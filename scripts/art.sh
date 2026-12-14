set -e
rm -rf art
mkdir -p art
cp -r out/_next art/nx
cp out/index.html out/favicon.ico art/
[ -d out/w ] && cp -r out/w art/
find art -type f \( -name "*.html" -o -name "*.js" -o -name "*.css" \) -exec sed -i 's#\./_next/#./nx/#g; s#"/_next/#"./nx/#g' {} +
node scripts/slim.mjs
