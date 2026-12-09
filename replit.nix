{pkgs}: {
  deps = [
    pkgs.ffmpeg
    pkgs.pulseaudio
    pkgs.xorg.xrandr
    pkgs.xdotool
    pkgs.novnc
    pkgs.x11vnc
    pkgs.xorg.xorgserver
    pkgs.firefox
  ];
}
