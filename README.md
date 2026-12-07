# INOXIO.GITHUB.IO

Our company page for [inoxio.github.io](https://inoxio.github.io)

It uses [Jekyll](https://jekyllrb.com) without any theme.


## start locally

No local Ruby needed. Run in the project root:

```sh
docker run --rm -it \
  -p 4000:4000 -p 35729:35729 \
  -v "$PWD":/srv/jekyll -w /srv/jekyll \
  ruby:3.3 \
  sh -c "bundle install && bundle exec jekyll serve --host 0.0.0.0 --livereload"
```

and goto http://localhost:4000

Port `35729` is used by livereload. Stop with `Ctrl+C`.

## deploy

simply push master branch
