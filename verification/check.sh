#!/bin/sh
# Checks the model of the guard with TLC, inside Docker and without a network.
#
# The first line of each .cfg says what TLC must answer: `pass`, or the name of
# the rule that it must break. A model that stops noticing a mistake fails too.
# It uses the same idea, version and image as Codara Studio does for its own
# models: https://github.com/codara-solutions/codara-studio/tree/main/verification
set -eu

VERSION=1.7.4
SHA256=936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88
IMAGE=eclipse-temurin:21-jre@sha256:0b99b3376fbb50dbf9c0af8535fdd5b8eb0d3fdfc8b1e4967f383b6919f6901a

here=$(cd "$(dirname "$0")" && pwd)
out=$here/out
jar=$out/tla2tools-$VERSION.jar
mkdir -p "$out"

[ -f "$jar" ] || curl -fsSL -o "$jar" "https://github.com/tlaplus/tlaplus/releases/download/v$VERSION/tla2tools.jar"
echo "$SHA256  $jar" | sha256sum -c --quiet - || { rm -f "$jar"; echo "The file of TLC is not the expected one." >&2; exit 1; }

check() {
  name=$1
  expect=$(sed -n '1s/^\\\* expect: //p' "$here/$name.cfg")
  docker run --rm --cpus 2 -m 2g --network none -v "$jar:/tla.jar:ro" -v "$here:/spec:ro" -w /spec "$IMAGE" \
    java -XX:+UseParallelGC -Xmx1g -cp /tla.jar tlc2.TLC -workers 1 -metadir /tmp/tlc -config "$name.cfg" SourceGuard.tla \
    > "$out/$name.out" 2>&1 || true

  if grep -q 'No error has been found' "$out/$name.out"; then got=pass
  elif grep -q 'Temporal properties were violated' "$out/$name.out"; then got=temporal
  else got=$(sed -n 's/^Error: Invariant \([A-Za-z]*\) is violated.*/\1/p' "$out/$name.out"); fi
  states=$(sed -n 's/.* generated, \([0-9]*\) distinct.*/\1/p' "$out/$name.out" | tail -1)

  if [ "$got" = "$expect" ]; then
    printf 'ok    %-34s %-22s %s states\n' "$name" "$expect" "$states"
  else
    printf 'FAIL  %-34s expected %s, got %s. See verification/out/%s.out\n' "$name" "$expect" "${got:-an error}" "$name"
    return 1
  fi
}

# The five checks do not depend on each other, so they run at the same time.
jobs=
for config in "$here"/*.cfg; do
  check "$(basename "$config" .cfg)" &
  jobs="$jobs $!"
done
failed=0
for job in $jobs; do wait "$job" || failed=1; done
exit $failed
