#!/bin/bash

# Disable ssh
systemctl mask --runtime ssh.service ssh.socket || true
systemctl stop ssh.service ssh.socket || true

# Disable weston
systemctl disable weston || true
rm /etc/systemd/system/weston.service || true

chmod +x /root/ama-agent.sh || true
