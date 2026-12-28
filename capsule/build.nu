#!/usr/bin/env nu
# build.nu -- gather posts, topics, and links into capsule/build/posts.vau,
# then run build.vau to write capsule/site as gemtext.
#
# Run from the blog root:  nu capsule/build.nu
# CAPSULE_POSTS / CAPSULE_LINKS / CAPSULE_SITE override the inputs and output.

let root = ($env.CAPSULE_ROOT? | default $env.PWD)
let posts_dir = ($env.CAPSULE_POSTS? | default "content/posts")
let links_file = ($env.CAPSULE_LINKS? | default "src/data/links.ts")
let caps = ($root | path join "capsule")
let site_dir = ($env.CAPSULE_SITE? | default ($caps | path join "site"))
let vau_bin = ($env.VAU? | default "/Users/v/vau/bin/vau")

def vau-str [s: string] {
  '"' + ($s | str replace --all '\' '\\' | str replace --all '"' '\"' | str replace --all (char nl) ' ') + '"'
}

def unquote [s: string] {
  let t = ($s | str trim | str trim --right --char ',' | str trim)
  if (($t | str starts-with '"') and ($t | str ends-with '"')) or (($t | str starts-with "'") and ($t | str ends-with "'")) {
    if (($t | str length) >= 2) { $t | str substring 1..-2 } else { '' }
  } else { $t }
}

def fm-field [fm: string, key: string] {
  let line = ($fm | lines | where {|l| $l =~ $'^($key):' } | first | default '')
  if ($line | is-empty) { '' } else {
    unquote ($line | str replace --regex $'^($key):\s*' '')
  }
}

def topic-slug [s: string] {
  $s | str trim | str lowercase | str replace --all --regex '[^a-z0-9]+' '-' | str trim --char '-'
}

def parse-tags [fm: string] {
  let line = ($fm | lines | where {|l| $l =~ '^tags:' } | first | default '')
  if ($line | is-empty) { [] } else {
    $line
    | str replace --regex '^tags:\s*' ''
    | str trim --char '['
    | str trim --char ']'
    | split row ','
    | each {|t| unquote $t }
    | where {|t| not ($t | is-empty) }
  }
}

def parse-post [file: string] {
  let raw = (open --raw $file)
  let m = ($raw | parse --regex '(?s)^---\n(?P<fm>.*?)\n---\n?(?P<body>.*)$')
  if ($m | is-empty) {
    { slug: ($file | path parse | get stem), title: ($file | path parse | get stem), date: '', desc: '', tags: [], path: $file }
  } else {
    let fm = ($m | first | get fm)
    let body = ($m | first | get body)
    let tmp = ($root | path join "capsule/build/tmp-post.md")
    $body | save -f $tmp
    {
      slug: ($file | path parse | get stem)
      title: (fm-field $fm "title")
      date: (fm-field $fm "date" | str substring 0..9)
      desc: (fm-field $fm "description")
      tags: (parse-tags $fm)
      path: $tmp
    }
  }
}

# Parse the simple entries in src/data/links.ts.
def parse-links [file: string] {
  if not ($file | path exists) { return [] }
  let raw = (open --raw $file)
  let body = ($raw | str replace --regex '(?s)^.*?\[\s*' '' | str replace --regex '(?s)\];.*$' '')
  let blocks = ($body | split row '  {')
  $blocks
  | skip 1
  | each {|b|
    let f = {|k| unquote ($b | lines | where {|l| $l =~ $'^\s*($k):' } | first | default '' | str replace --regex $'^\s*($k):\s*' '') }
    let slug = (do $f "slug")
    if ($slug | is-empty) { null } else {
      { slug: $slug, title: (do $f "title"), href: (do $f "href"), date: (do $f "date" | str substring 0..9), note: (do $f "note") }
    }
  }
  | where {|l| ($l | is-not-empty) }
}

let post_files = (glob ($root | path join $posts_dir | path join '*.md') | default [])
let posts = ($post_files | each {|f| parse-post $f } | sort-by date --reverse)
let links = (parse-links ($root | path join $links_file))

let profile = (open ($root | path join "src/data/profile.json"))
let profile_intro = ($profile.intro | each {|line| $line | each {|s| if (($s | describe) == 'string') { $s } else { $s.label } } | str join '' })
let profile_links = (
  (($profile.intro | flatten | where {|s| ($s | describe) != 'string' } | each {|s| { label: $s.label, href: $s.href } })
    | append $profile.contacts)
  | uniq-by href
)

let topics = (
  $posts
  | each {|p| $p.tags | each {|t| { tag: $t, slug: (topic-slug $t), post: $p.slug } } }
  | flatten
  | group-by slug
  | transpose slug rows
  | each {|g| { slug: $g.slug, name: ($g.rows | first | get tag), posts: ($g.rows | get post) } }
  | sort-by name
)

let latest = (
  ($posts | each {|p| { kind: "post", date: ($p.date | default ''), title: $p.title, href: $'/writing/($p.slug).gmi' } })
  | append ($links | each {|l| { kind: "link", date: ($l.date | default ''), title: $l.title, href: $'/links/($l.slug).gmi' } })
  | sort-by date --reverse
  | first 12
)

mkdir ($caps | path join "build")
mkdir ($site_dir | path join "writing")
mkdir ($site_dir | path join "topics")
mkdir ($site_dir | path join "links")

let post_lines = ($posts | each {|p|
  (' (list ' + ([$p.slug $p.title $p.date $p.desc] | each {|s| vau-str $s } | str join ' ') +
    ' (list ' + ($p.tags | each {|t| vau-str $t } | str join ' ') + ') ' + (vau-str $p.path) + ')')
} | str join "\n")

let topic_lines = ($topics | each {|t|
  (' (list ' + (vau-str $t.slug) + ' ' + (vau-str $t.name) + ' (list ' +
    ($t.posts | each {|s| vau-str $s } | str join ' ') + '))')
} | str join "\n")

let link_lines = ($links | each {|l|
  ' (list ' + ([$l.slug $l.title $l.href $l.date $l.note] | each {|s| vau-str ($s | default '') } | str join ' ') + ')'
} | str join "\n")

let latest_lines = ($latest | each {|i|
  ' (list ' + ([$i.kind $i.date $i.title $i.href] | each {|s| vau-str ($s | default '') } | str join ' ') + ')'
} | str join "\n")

let profile_intro_lines = ($profile_intro | each {|s| vau-str $s } | str join ' ')
let profile_link_lines = ($profile_links | each {|l|
  ' (list ' + (vau-str $l.label) + ' ' + (vau-str $l.href) + ')'
} | str join "\n")

let manifest = ("($define! capsule-site " + (vau-str $site_dir) + ")\n" +
  "($define! profile-name " + (vau-str $profile.name) + ")\n" +
  "($define! profile-pronouns " + (vau-str $profile.pronouns) + ")\n" +
  "($define! profile-tagline " + (vau-str $profile.tagline) + ")\n" +
  "($define! profile-intro (list " + $profile_intro_lines + "))\n" +
  "($define! profile-links (list\n" + $profile_link_lines + "\n))\n" +
  "($define! profile-copyright " + (vau-str $profile.footer.copyright) + ")\n" +
  "($define! profile-gemini " + (vau-str $profile.footer.gemini) + ")\n" +
  "($define! profile-web " + (vau-str $profile.footer.web) + ")\n" +
  "($define! posts (list\n" + $post_lines + "\n))\n" +
  "($define! topics (list\n" + $topic_lines + "\n))\n" +
  "($define! links (list\n" + $link_lines + "\n))\n" +
  "($define! latest (list\n" + $latest_lines + "\n))\n")

$manifest | save -f ($caps | path join "build/posts.vau")
do { cd $caps; ^$vau_bin build.vau }
