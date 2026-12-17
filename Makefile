HUGO := $(if $(wildcard .bin/hugo),.bin/hugo,hugo)

.PHONY: preview new build check publish
preview:
	$(HUGO) server --renderToMemory --buildDrafts --buildFuture

new:
	@printf '%s\n' "$(slug)" | grep -Eq '^[a-z0-9]+(-[a-z0-9]+)*$$' || { echo 'Try make new slug=my-title'; exit 1; }
	$(HUGO) new content "$(slug)/index.md"

build:
	$(HUGO) --cleanDestinationDir --minify --panicOnWarning

check: build
	$(HUGO) list published | python3 tests/check_site.py

publish: build
	@test "$$(git branch --show-current)" = develop || { echo 'Publish from develop.'; exit 1; }
	@test -z "$$(git status --porcelain)" || { echo 'Commit your changes before publishing.'; exit 1; }
	git push origin develop
	npx --yes wrangler@4 deploy
