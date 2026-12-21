# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Hotel Tycoon: Pixel Resort har bara en variant.
#   . ios-linux/variant.sh [hotel]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-hotel}
case "$VARIANT" in
  hotel) APPNAMN=HotelTycoon; BUNDLE=io.eightbitcat.hoteltycoonpixelresort; APPID=6850263794; NAMN="Hotel Tycoon: Pixel Resort"; SCHEMA=hoteltycoon ;;
  *) echo "okänd variant «$VARIANT» (hotel)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
