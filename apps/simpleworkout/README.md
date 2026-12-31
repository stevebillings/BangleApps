# Simple Workout

Shows four things about a bike ride, in text as large and bold as fits:

* elapsed time
* distance in miles, from the watch's GPS
* current heart rate (`HR`)
* highest heart rate during this ride (`MAX`)

## Using it

* Wait for the bottom left box to change from a red `NO GPS` to a green `GPS`. The watch vibrates for a second the first time this happens after the app is opened, so there is no need to watch the screen. You can start sooner, but distance is only counted once there is a GPS fix.
* Press the button to start. The bottom right box changes from `READY` to `RIDING`.
* Press it again to end the ride. The box shows `ENDED` and the results stay on screen.
* Press it again to start a new ride from zero.
* Hold the button to exit to the clock.

An ended ride can't be resumed, and rides aren't saved.

If you leave the app during a ride, the ride is still in progress when you come back. The time away is counted, and distance is measured in a straight line from where you left.
This app shares its workout state with the Run and Run+ apps, so a workout left running in one of them shows as running in the others.
