#!/bin/sh
# Token drift between the code and the Figma file (2vgKu1CEc6b79vwFHLYcFM), with no Figma call.
# Figma's variables are synced from tokens.css by hand, within the Starter plan's call budget
# (AGENTS.md, Figma), so this compares the --ds-* declarations of tokens.css (comments ignored) at
# the commit last synced to Figma with the working tree.
#
#   npm run figma:drift                  against LAST_SYNCED below
#   sh scripts/figma-token-drift.sh <commit>
#
# No output but the last line = Figma's variables still match the code. Otherwise "<" lines are
# what Figma has and ">" lines what the code has now: sync the variables, then set LAST_SYNCED to
# the commit they were synced from, in the same pull request.
LAST_SYNCED="${1:-b5b6c87}"
TOKENS=src/components/design-system/tokens/tokens.css
cd "$(git rev-parse --show-toplevel)" || exit 1
declarations() { sed 's#/\*.*\*/##' | grep -E '^[[:space:]]*--ds-' | sed 's/[[:space:]]\{1,\}/ /g' | sort; }
old=$(mktemp) && new=$(mktemp) || exit 1
git show "$LAST_SYNCED:$TOKENS" | declarations > "$old"
declarations < "$TOKENS" > "$new"
diff "$old" "$new"
status=$?
rm -f "$old" "$new"
[ $status -eq 0 ] && echo "No token drift since $LAST_SYNCED."
exit $status
