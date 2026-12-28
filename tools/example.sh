# Internal fixture generator. Never apply the sample identity to a developer machine.
if [ "$GIT_CONFIG_GLOBAL" != "$HOME/.gitconfig" ] || [ "$PWD" != "$HOME/photo" ] || [ -e "$GIT_CONFIG_GLOBAL" ] || [ "$GIT_CONFIG_NOSYSTEM" != 1 ]; then
    echo "Use node tools/make-seed.mjs" >&2
    exit 2
fi
git config --global user.name "Hanzi"
git config --global user.email "learner@example.invalid"
git config --global init.defaultBranch main
git config --global core.quotepath false
git config --global advice.detachedHead false
git config --global commit.gpgsign false
git init -q --template= -b main
cat > Preview.java <<'JAVA'
public final class Preview {
    static final int MAX_WIDTH = 160;

    static int width(int original) {
        return Math.min(original, MAX_WIDTH);
    }
}
JAVA
cat > README.md <<'END'
# Photo Preview
Keep the original ratio. Limit preview width to 640px.
END
printf 'photo.db*\n*.log\n' > .gitignore
git add .
git commit -qm '사진 미리보기 추가'
cat > check.sh <<'CHECK'
#!/bin/bash
# Check the configured limit in the working file, index or a revision.
set -eu -o pipefail
case "$1" in
  work) src=$(cat Preview.java) ;;
  index) src=$(git show :Preview.java) ;;
  *) src=$(git show "$1:Preview.java") ;;
esac
value=$(printf '%s\n' "$src" | sed -n 's/^ *static final int MAX_WIDTH = \([0-9]*\);$/\1/p')
if test "$value" = 640; then
  echo "PASS  $1 · MAX_WIDTH = 640"
else
  echo "FAIL  $1 · expected 640, got $value" >&2
  exit 1
fi
CHECK
chmod +x check.sh
git add check.sh
git commit -qm '미리보기 너비 검사 추가'
git switch -qc feature
printf 'public enum Theme { LIGHT, DARK }\n' > Theme.java
git add Theme.java
git commit -qm '라이트·다크 테마 지원'
git switch -qc wide main
sed -i 's/160/960/' Preview.java
git commit -qam '큰 화면에서 960px 허용'
git switch -q main
sed -i 's/160/320/' Preview.java
git add Preview.java
sed -i 's/320/640/' Preview.java
