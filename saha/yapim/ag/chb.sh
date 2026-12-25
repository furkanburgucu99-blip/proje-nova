#!/bin/sh
exec ip netns exec agb /opt/pw-browsers/chromium "$@"
