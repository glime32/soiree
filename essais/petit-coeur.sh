#!/bin/sh
# Joue l'écran de la télé sur un seul petit cœur bridé, pour savoir ce que supporte une machine très lente.
#   essais/petit-coeur.sh [DOSSIER_DU_JEU]          CPU=7 MHZ=1000 PART=35 par défaut
# Tout le navigateur (page, carte graphique, son, réseau) tient dans PART % de ce cœur. Aucune fenêtre.
# Les petits cœurs d'un Lunar Lake partagent leur horloge : celui-ci suit les autres, vers 1400 MHz.
# 35 % de 1400 MHz valent 50 % de 1000 MHz ; la vraie moyenne est écrite à chaque ligne.
# La fréquence d'avant est remise à la fin, même après une erreur ou Ctrl+C.
set -eu
ici=$(cd "$(dirname "$0")/.." && pwd)
CPU=${CPU:-7} MHZ=${MHZ:-1000} PART=${PART:-35}
# Un seul essai à la fois ; si un autre a laissé le cœur bridé, on remet la fréquence des cœurs voisins.
exec 9> "${XDG_RUNTIME_DIR:-/tmp}/petit-coeur.verrou"
flock -w 600 9
f=/sys/devices/system/cpu/cpu$CPU/cpufreq
avant=$(sort -n /sys/devices/system/cpu/cpu[4-7]/cpufreq/scaling_max_freq | tail -1)
D=$(mktemp -d)
remettre() { echo "$avant" | sudo -n tee "$f/scaling_max_freq" > /dev/null; rm -r "$D"; echo "cœur $CPU remis à $(($(cat "$f/scaling_max_freq") / 1000)) MHz"; }
trap remettre EXIT
trap 'exit 130' INT TERM
echo $((MHZ * 1000)) | sudo -n tee "$f/scaling_max_freq" > /dev/null

# Un quota par défaut arrête tout 50 ms sur 100 : on le découpe en tranches de 4 ms, comme un cœur deux fois plus lent.
cat > "$D/navigateur" <<FIN
#!/bin/sh
exec systemd-run --user --scope --quiet --collect -p AllowedCPUs=$CPU -p CPUQuota=$PART% -p CPUQuotaPeriodSec=4ms sh -c 'cut -d: -f3 /proc/self/cgroup > "$D/groupe"; exec "\$@"' sh "$CHROMIUM" "\$@"
FIN
chmod +x "$D/navigateur"
echo "cœur $CPU, $(($(cat "$f/scaling_max_freq") / 1000)) MHz au plus, $PART % ; machine : $(cat /sys/devices/system/cpu/cpu$CPU/cpufreq/energy_performance_preference)"
GROUPE="$D/groupe" COEUR=$CPU CHROMIUM="$D/navigateur" "${PYTHON:-python3}" "$ici/essais/fluidite.py" "${1:-$ici}"
