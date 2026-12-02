#!/usr/bin/env bash
set -u

BASE_URL="${BASE_URL:-http://127.0.0.1:3000}"
CAR_ID="${CAR_ID:-cmthfglbo000531ijzohqanhq}"
failures=0

routes=(
  "/|/"
  "/en|/en"
  "/fr|/"
  "/ar|/ar"
  "/en/cars|/en/cars"
  "/en/cars/|/en/cars"
  "/fr/cars|/cars"
  "/fr/cars?page=1&limit=2|/cars?page=1&limit=2"
  "/ar/cars|/ar/cars"
  "/en/location-voiture|/en/location-voiture"
  "/fr/location-voiture|/location-voiture"
  "/ar/location-voiture|/ar/location-voiture"
  "/en/location-voiture/casablanca|/en/location-voiture/casablanca"
  "/fr/location-voiture/casablanca|/location-voiture/casablanca"
  "/ar/location-voiture/casablanca|/ar/location-voiture/casablanca"
  "/en/location-voiture/aeroport-casablanca-mohammed-v|/en/location-voiture/aeroport-casablanca-mohammed-v"
  "/fr/location-voiture/aeroport-casablanca-mohammed-v|/location-voiture/aeroport-casablanca-mohammed-v"
  "/ar/location-voiture/aeroport-casablanca-mohammed-v|/ar/location-voiture/aeroport-casablanca-mohammed-v"
  "/en/location-voiture/marrakech|/en/location-voiture/marrakech"
  "/fr/location-voiture/marrakech|/location-voiture/marrakech"
  "/ar/location-voiture/marrakech|/ar/location-voiture/marrakech"
  "/en/location-voiture/aeroport-marrakech-menara|/en/location-voiture/aeroport-marrakech-menara"
  "/fr/location-voiture/aeroport-marrakech-menara|/location-voiture/aeroport-marrakech-menara"
  "/ar/location-voiture/aeroport-marrakech-menara|/ar/location-voiture/aeroport-marrakech-menara"
  "/en/location-voiture/economique|/en/location-voiture/economique"
  "/fr/location-voiture/economique|/location-voiture/economique"
  "/ar/location-voiture/economique|/ar/location-voiture/economique"
  "/en/about|/en/about"
  "/fr/about/|/about"
  "/ar/about|/ar/about"
  "/cars|/en/cars"
  "/location-voiture|/en/location-voiture"
  "/location-voiture/casablanca|/en/location-voiture/casablanca"
  "/location-voiture/aeroport-casablanca-mohammed-v|/en/location-voiture/aeroport-casablanca-mohammed-v"
  "/location-voiture/marrakech|/en/location-voiture/marrakech"
  "/location-voiture/aeroport-marrakech-menara|/en/location-voiture/aeroport-marrakech-menara"
  "/location-voiture/economique|/en/location-voiture/economique"
  "/about|/en/about"
  "/en/cars/${CAR_ID}|/en/cars/${CAR_ID}"
  "/fr/cars/${CAR_ID}|/cars/${CAR_ID}"
  "/ar/cars/${CAR_ID}|/ar/cars/${CAR_ID}"
  "/cars/${CAR_ID}|/en/cars/${CAR_ID}"
  "/en/cars/reserve?carId=${CAR_ID}|/en/cars/reserve?carId=${CAR_ID}"
  "/fr/cars/reserve?carId=${CAR_ID}|/cars/reserve?carId=${CAR_ID}"
  "/ar/cars/reserve?carId=${CAR_ID}|/ar/cars/reserve?carId=${CAR_ID}"
  "/cars/reserve?carId=${CAR_ID}|/en/cars/reserve?carId=${CAR_ID}"
  "/en/cars?page=1&limit=2|/en/cars?page=1&limit=2"
  "/fr/location-voiture/unknown-city|/location-voiture"
  "/en/location-voiture/unknown-city|/en/location-voiture"
  "/ar/location-voiture/unknown-city|/ar/location-voiture"
  "/legacy-unknown-path|/"
  "/robots.txt|/robots.txt"
  "/robots.txt/|/robots.txt"
  "/sitemap.xml|/sitemap.xml"
  "/sitemap.xml/|/sitemap.xml"
)

printf 'Source URL\tStatus\tLocation\tOne hop\tFinal status\n'

for host in atlasdrive.space www.atlasdrive.space; do
  for route in "${routes[@]}"; do
    source_path="${route%%|*}"
    target_path="${route#*|}"
    expected_location="https://kelvocars.com${target_path}"

    response="$(
      curl -sSI --max-redirs 0 --connect-timeout 5 --max-time 15 \
        -H "Host: ${host}" \
        -o /dev/null -w '%{http_code}\t%{redirect_url}' \
        "${BASE_URL}${source_path}"
    )" || response=$'000\t'
    status="${response%%$'\t'*}"
    location="${response#*$'\t'}"

    final_response="$(
      curl -sSI --max-redirs 0 --connect-timeout 5 --max-time 15 \
        -H "Host: kelvocars.com" \
        -o /dev/null -w '%{http_code}\t%{redirect_url}' \
        "${BASE_URL}${target_path}"
    )" || final_response=$'000\t'
    final_status="${final_response%%$'\t'*}"
    final_location="${final_response#*$'\t'}"

    one_hop="no"
    if [[ "$status" == "301" && "$location" == "$expected_location" &&
      "$final_status" == "200" && -z "$final_location" ]]; then
      one_hop="yes"
    else
      failures=$((failures + 1))
    fi

    printf 'https://%s%s\t%s\t%s\t%s\t%s\n' \
      "$host" "$source_path" "$status" "${location:--}" "$one_hop" "$final_status"
  done
done

printf 'Failures: %s\n' "$failures"
(( failures == 0 ))
