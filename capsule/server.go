// server.go -- a Gemini capsule server (gemini://, port 1965) for a directory
// of .gmi files. Stdlib only; makes a self-signed cert on first run.
//
//	go run server.go -dir site -addr 127.0.0.1:1965
package main

import (
	"bufio"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/pem"
	"flag"
	"fmt"
	"html"
	"io"
	"log"
	"math/big"
	"mime"
	"net"
	"net/http"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"strings"
	"time"
)

var (
	dir      = flag.String("dir", "site", "capsule root")
	addr     = flag.String("addr", "127.0.0.1:1965", "listen address")
	certFile = flag.String("cert", "cert.pem", "TLS certificate (created if missing)")
	keyFile  = flag.String("key", "key.pem", "TLS private key (created if missing)")
	httpAddr = flag.String("http", "", "optional HTTP viewer address (e.g. 127.0.0.1:19651)")
)

func main() {
	flag.Parse()
	if *httpAddr != "" {
		go func() {
			log.Printf("http viewer at http://%s", *httpAddr)
			log.Fatal(http.ListenAndServe(*httpAddr, http.HandlerFunc(httpView)))
		}()
	}
	if _, err := os.Stat(*certFile); os.IsNotExist(err) {
		if err := selfSign(*certFile, *keyFile); err != nil {
			log.Fatal(err)
		}
		log.Printf("created %s and %s", *certFile, *keyFile)
	}
	cert, err := tls.LoadX509KeyPair(*certFile, *keyFile)
	if err != nil {
		log.Fatal(err)
	}
	ln, err := tls.Listen("tcp", *addr, &tls.Config{
		Certificates: []tls.Certificate{cert},
		MinVersion:   tls.VersionTLS12,
	})
	if err != nil {
		log.Fatal(err)
	}
	log.Printf("capsule at %s serving %s", *addr, *dir)
	for {
		conn, err := ln.Accept()
		if err != nil {
			continue
		}
		go serve(conn)
	}
}

func serve(conn net.Conn) {
	defer conn.Close()
	_ = conn.SetDeadline(time.Now().Add(15 * time.Second))

	// Request: one line, gemini://host[:port]/path[\r]\n
	r := bufio.NewReader(io.LimitReader(conn, 1024))
	line, err := r.ReadString('\n')
	if err != nil && line == "" {
		return
	}
	line = strings.TrimRight(line, "\r\n")
	u, err := url.Parse(line)
	if err != nil || u.Scheme != "gemini" || u.Host == "" {
		status(conn, 59, "Bad request")
		return
	}
	servePath(conn, u.Path)
}

func servePath(conn net.Conn, reqPath string) {
	if reqPath == "" {
		reqPath = "/"
	}
	if strings.Contains(reqPath, "..") || strings.Contains(reqPath, "\x00") {
		status(conn, 59, "Bad request")
		return
	}
	clean := path.Clean(reqPath)
	local := filepath.Join(*dir, filepath.FromSlash(strings.TrimPrefix(clean, "/")))
	info, err := os.Stat(local)
	if err != nil {
		notFound(conn)
		return
	}
	if info.IsDir() {
		if !strings.HasSuffix(reqPath, "/") {
			status(conn, 31, reqPath+"/")
			return
		}
		local = filepath.Join(local, "index.gmi")
		info, err = os.Stat(local)
		if err != nil {
			notFound(conn)
			return
		}
	}
	if info.IsDir() {
		notFound(conn)
		return
	}
	body, err := os.ReadFile(local)
	if err != nil {
		status(conn, 50, "Permanent failure")
		return
	}
	meta := mime.TypeByExtension(filepath.Ext(local))
	if meta == "" {
		if filepath.Ext(local) == ".gmi" {
			meta = "text/gemini; charset=utf-8"
		} else {
			meta = "application/octet-stream"
		}
	}
	fmt.Fprintf(conn, "20 %s\r\n", meta)
	_, _ = conn.Write(body)
}

func notFound(conn net.Conn) {
	if page, err := os.ReadFile(filepath.Join(*dir, "404.gmi")); err == nil {
		fmt.Fprintf(conn, "51 Not found\r\n")
		_, _ = conn.Write(page)
		return
	}
	status(conn, 51, "Not found")
}

func status(conn net.Conn, code int, meta string) {
	fmt.Fprintf(conn, "%02d %s\r\n", code, meta)
}

// httpView renders the same .gmi files as HTML, so a browser can show a capsule.
func httpView(w http.ResponseWriter, r *http.Request) {
	p := r.URL.Path
	if strings.Contains(p, "..") {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	clean := path.Clean("/" + p)
	local := filepath.Join(*dir, filepath.FromSlash(strings.TrimPrefix(clean, "/")))
	info, err := os.Stat(local)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	if info.IsDir() {
		if !strings.HasSuffix(p, "/") {
			http.Redirect(w, r, p+"/", http.StatusFound)
			return
		}
		local = filepath.Join(local, "index.gmi")
	}
	body, err := os.ReadFile(local)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	if filepath.Ext(local) == ".gmi" {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		io.WriteString(w, gemtextHTML(string(body)))
		return
	}
	if ct := mime.TypeByExtension(filepath.Ext(local)); ct != "" {
		w.Header().Set("Content-Type", ct)
	}
	_, _ = w.Write(body)
}

const viewHead = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>capsule</title><style>
body{background:#f6f5ef;color:#1b1b18;font:16px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;max-width:44rem;margin:2rem auto;padding:0 1.25rem}
a{color:#0b5d3b}h1,h2,h3{line-height:1.2}p{margin:.6rem 0}.l a{display:inline-block;padding:.1rem 0}.l a:before{content:"=> "}blockquote{border-left:3px solid #999;margin:.75rem 0;padding:.1rem 1rem;color:#555}pre{background:#e8e6dc;padding:.75rem;overflow:auto}hr{border:0;border-top:1px solid #ccc;margin:1.5rem 0}ul{padding-left:1.4rem}
@media(prefers-color-scheme:dark){body{background:#161613;color:#ddd9cc}a{color:#7fd4a8}pre{background:#23231f}blockquote{color:#aaa;border-color:#555}hr{border-color:#333}}
</style><body>`

// gemtextHTML turns gemtext lines into a small readable page.
func gemtextHTML(text string) string {
	var b strings.Builder
	b.WriteString(viewHead)
	sc := bufio.NewScanner(strings.NewReader(text))
	inPre, inList, inQuote := false, false, false
	closeList := func() {
		if inList {
			b.WriteString("</ul>\n")
			inList = false
		}
	}
	closeQuote := func() {
		if inQuote {
			b.WriteString("</blockquote>\n")
			inQuote = false
		}
	}
	for sc.Scan() {
		line := strings.TrimRight(sc.Text(), "\r")
		trim := strings.TrimSpace(line)
		if strings.HasPrefix(trim, "```") {
			closeList()
			closeQuote()
			if inPre {
				b.WriteString("</pre>\n")
				inPre = false
			} else {
				b.WriteString("<pre>")
				inPre = true
			}
			continue
		}
		if inPre {
			b.WriteString(html.EscapeString(line) + "\n")
			continue
		}
		switch {
		case trim == "":
			closeList()
			closeQuote()
		case strings.HasPrefix(trim, "### "):
			closeList()
			closeQuote()
			b.WriteString("<h3>" + html.EscapeString(trim[4:]) + "</h3>\n")
		case strings.HasPrefix(trim, "## "):
			closeList()
			closeQuote()
			b.WriteString("<h2>" + html.EscapeString(trim[3:]) + "</h2>\n")
		case strings.HasPrefix(trim, "# "):
			closeList()
			closeQuote()
			b.WriteString("<h1>" + html.EscapeString(trim[2:]) + "</h1>\n")
		case strings.HasPrefix(trim, "=> "):
			closeList()
			closeQuote()
			rest := strings.TrimSpace(trim[3:])
			uri, label := rest, rest
			if i := strings.IndexAny(rest, " \t"); i >= 0 {
				uri, label = rest[:i], strings.TrimSpace(rest[i+1:])
			}
			href := uri
			if href == "/index.gmi" {
				href = "/"
			}
			b.WriteString(`<p class="l"><a href="` + html.EscapeString(href) + `">` + html.EscapeString(label) + "</a></p>\n")
		case strings.HasPrefix(trim, "* "):
			closeQuote()
			if !inList {
				b.WriteString("<ul>\n")
				inList = true
			}
			b.WriteString("<li>" + html.EscapeString(trim[2:]) + "</li>\n")
		case strings.HasPrefix(trim, "> "):
			closeList()
			if !inQuote {
				b.WriteString("<blockquote>\n")
				inQuote = true
			}
			b.WriteString("<p>" + html.EscapeString(trim[2:]) + "</p>\n")
		case trim == "---":
			closeList()
			closeQuote()
			b.WriteString("<hr>\n")
		default:
			closeList()
			closeQuote()
			b.WriteString("<p>" + html.EscapeString(trim) + "</p>\n")
		}
	}
	if inPre {
		b.WriteString("</pre>\n")
	}
	closeList()
	closeQuote()
	b.WriteString("</body>\n")
	return b.String()
}

// uriToView maps a capsule URI path to a viewable page path.
func uriToView(href string) string {
	if href == "" || href == "/" {
		return "/"
	}
	if strings.HasSuffix(href, "/") {
		return href
	}
	return href
}


func selfSign(certPath, keyPath string) error {
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		return err
	}
	tpl := &x509.Certificate{
		SerialNumber: big.NewInt(1),
		Subject:      pkix.Name{CommonName: "vau capsule"},
		NotBefore:    time.Now().Add(-time.Hour),
		NotAfter:     time.Now().AddDate(10, 0, 0),
		KeyUsage:     x509.KeyUsageDigitalSignature,
		ExtKeyUsage:  []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth},
		DNSNames:     []string{"localhost"},
		IPAddresses:  []net.IP{net.ParseIP("127.0.0.1"), net.ParseIP("::1")},
	}
	der, err := x509.CreateCertificate(rand.Reader, tpl, tpl, &key.PublicKey, key)
	if err != nil {
		return err
	}
	certPEM := pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: der})
	if err := os.WriteFile(certPath, certPEM, 0o644); err != nil {
		return err
	}
	keyDER, err := x509.MarshalECPrivateKey(key)
	if err != nil {
		return err
	}
	keyPEM := pem.EncodeToMemory(&pem.Block{Type: "EC PRIVATE KEY", Bytes: keyDER})
	return os.WriteFile(keyPath, keyPEM, 0o600)
}
