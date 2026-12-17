# {{ .Title }}

{{ if .IsPage -}}
{{ $author := index hugo.Data.authors (.Params.author | default "franleplant") -}}
By [{{ $author.name }}]({{ $author.url | absURL }}) · Published {{ .Date.Format "2006-01-02" }}{{ if .Lastmod.After .Date }} · Updated {{ .Lastmod.Format "2006-01-02" }}{{ end }}
{{ end -}}
[Original page]({{ .Permalink }}){{ range .GetTerms "topic" }} · [{{ .Title }}]({{ .Permalink }}){{ end }}

{{ with .Description -}}
> {{ . | strings.TrimSpace }}

{{ end -}}
{{/* Inline the blog's numbered references so article [1] links never collide in llms-full.txt. */ -}}
{{- $body := .RenderShortcodes | strings.TrimSpace -}}
{{- $definition := `(?m)^\[([0-9]+)\]:[ \t]+(https?://\S+)[ \t]*$` -}}
{{- $links := findRESubmatch $definition $body -}}
{{- range $i, $part := split $body "```" -}}
  {{- if $i }}```{{ end -}}
  {{- if mod $i 2 -}}
    {{- $part -}}
  {{- else -}}
    {{- range $links -}}
      {{- $part = replace $part (printf "][%s]" (index . 1)) (printf "](%s)" (index . 2)) -}}
    {{- end -}}
    {{- $part
      | replaceRE $definition ""
      | replaceRE `(?s)<!--.*?-->` ""
      | replaceRE `\]\(#` (printf "](%s#" $.Permalink)
      | replaceRE `\]\(\./` (printf "](%s" $.Permalink)
      | replaceRE `\]\(/` (printf "](%s" site.BaseURL)
      | replaceRE `(src|href|poster)="\./` (printf `$1="%s` $.Permalink)
      | replaceRE `(src|href|poster)="/` (printf `$1="%s` site.BaseURL)
    -}}
  {{- end -}}
{{- end }}
