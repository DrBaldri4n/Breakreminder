/* extension.js
 *
 * SPDX-License-Identifier: GPL-2.0-or-later
 *
 * Simple GNOME Shell extension:
 * - Counts down 20 minutes in the panel
 * - Shows a notification
 * - Runs a 25 second break timer in the panel
 */

import St from 'gi://St';
import GLib from 'gi://GLib';
import Clutter from 'gi://Clutter';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

const WORK_MINUTES_DEFAULT = 20;
const WORK_INTERVAL_SECONDS = 60;   // 60 seconds = 1 minute
const BREAK_SECONDS_DEFAULT = 25;

export default class TwentyTwentyExtension extends Extension {
    enable() {
        // Initial work time in minutes
        this._minutesLeft = WORK_MINUTES_DEFAULT;

        // Panel button with a label only
        this._indicator = new PanelMenu.Button(0.0, 'TwentyTwenty', false);

        // Label showing the remaining minutes
        this._label = new St.Label({
            text: this._minutesLeft.toString(),
            y_align: Clutter.ActorAlign.CENTER,
        });

        this._indicator.add_child(this._label);

        // Add to top panel (right side)
        Main.panel.addToStatusArea('twentyTwentyIndicator', this._indicator, 0, 'left');

        this._startWorkCountdown();
    }

    _startWorkCountdown() {
        this._timeoutId = GLib.timeout_add_seconds(
            GLib.PRIORITY_DEFAULT,
            WORK_INTERVAL_SECONDS,
            () => {
                this._minutesLeft -= 1;

                if (this._minutesLeft <= 0) {
                    // Stop at 0 and show notification
                    this._minutesLeft = 0;
                    this._label.set_text('0');

                    log('TwentyTwenty extension: work countdown finished');

                    Main.notify(
                        'Time for a break',
                        'Focus on an object 20 meters away'
                    );

                    // Start 25-second break timer
                    this._startBreakCountdown();

                    return GLib.SOURCE_REMOVE; // stop work timer
                }

                this._label.set_text(this._minutesLeft.toString());
                return GLib.SOURCE_CONTINUE;
            }
        );
    }

    _startBreakCountdown() {
        // 25-second break countdown
        this._breakSecondsLeft = BREAK_SECONDS_DEFAULT;

        // Stop a previous break timer if it exists
        if (this._breakTimeoutId) {
            GLib.source_remove(this._breakTimeoutId);
            this._breakTimeoutId = null;
        }

        // Show first value immediately
        this._label.set_text(this._breakSecondsLeft.toString());

        this._breakTimeoutId = GLib.timeout_add_seconds(
            GLib.PRIORITY_DEFAULT,
            1, // every second
            () => {
                this._breakSecondsLeft -= 1;

                if (this._breakSecondsLeft < 0) {
                    log('TwentyTwenty extension: break countdown finished – playing sound');

                    try {
                        GLib.spawn_command_line_async(
                            'paplay /usr/share/sounds/gnome/default/alerts/hum.ogg'
                        );
                    } catch (e) {
                        logError(e, 'TwentyTwenty: failed to play sound');
                    }

                    this._minutesLeft = WORK_MINUTES_DEFAULT;
                    this._label.set_text(this._minutesLeft.toString());
                    this._startWorkCountdown();

                    return GLib.SOURCE_REMOVE;
                }
                this._label.set_text(this._breakSecondsLeft.toString());
                return GLib.SOURCE_CONTINUE; // keep counting down
            }
        );
    }


    disable() {
        if (this._timeoutId) {
            GLib.source_remove(this._timeoutId);
            this._timeoutId = null;
        }

        if (this._breakTimeoutId) {
            GLib.source_remove(this._breakTimeoutId);
            this._breakTimeoutId = null;
        }

        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }
    }
}
