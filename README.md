# BreakReminder – 20-20-20 Rule GNOME Extension

BreakReminder is a simple GNOME Shell extension that helps you follow the **20-20-20 rule**:  
Every 20 minutes, look at something 20 meters away for 20 seconds.

## Features

- Countdown *work timer* in the top panel (default: 20 minutes)
- Automatic notification:  
  *“Time for a break – focus on an object 20 meters away”*
- Visible *break timer* (default: 25 seconds) counting down in the panel
- Optional sound when the break period ends
- Runs fully locally, no network access

## Installation

1. Create the extension directory:

2. Copy the files:

- `metadata.json`
- `extension.js`

into this directory.

3. Restart GNOME Shell:

- X11: `Alt` + `F2` → `r` → Enter  
- Wayland: log out and log in again

4. Enable the extension:

- Open *Extensions* or *Extension Manager* and enable **BreakReminder**, or  
- Use the terminal:

  ```
  gnome-extensions enable breakreminder@dev.local
  ```

## Usage

- The indicator in the top panel shows the remaining work minutes.
- When the timer reaches 0:
- A notification is shown.
- A break timer starts and counts down seconds in the panel.
- After the break, a sound plays and a new work cycle starts automatically.

## Configuration

Currently, work and break durations are defined as constants in `extension.js`:

