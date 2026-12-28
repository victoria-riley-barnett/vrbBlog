#!/usr/bin/env nu
# watch.nu -- rebuild capsule/site and the Astro dist when source content changes.
# Run from the blog root in its own pane:  nu capsule/watch.nu
#
# Sources watched:
#   content/**/*            posts and other markdown
#   src/**/*                pages, layouts, lib, data (profile.json, links.ts, projects.ts)
#   theme/**/*              style.css
#
# Edit sources, not capsule/site/*.gmi (those are generated).

let root = ($env.CAPSULE_ROOT? | default $env.PWD)

def snapshot [] {
  let paths = (
    (glob ($root | path join "content/**/*"))
    | append (glob ($root | path join "src/**/*"))
    | append (glob ($root | path join "theme/**/*"))
    | where {|p| ($p | path type) == 'file' }
  )
  $paths
  | each {|p| ls $p | first }
  | select name modified
  | sort-by name
  | to nuon
}

def rebuild [] {
  let t = (date now | format date '%H:%M:%S')
  print $"($t) change — rebuilding"
  let c = (do { cd $root; ^nu capsule/build.nu } out+err>| lines | last 1)
  print $"  capsule: ($c)"
  let a = (do { cd $root; ^npm run build } out+err>| lines | where {|l| $l =~ 'page\(s\) built|error|Error' } | last 1 | default '')
  print $"  astro:   ($a | str trim)"
}

print ('watching ' + $root + '/content, src, theme (Ctrl-C to stop)')
mut prev = (snapshot)
loop {
  sleep 1sec
  let cur = (snapshot)
  if $cur != $prev {
    $prev = $cur
    rebuild
  }
}
