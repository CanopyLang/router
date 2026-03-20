// Router package FFI

/**
 * Create a no-op navigation key for testing purposes.
 * Nav.Key at runtime is just a callback function, so a no-op function works.
 *
 * @canopy-type a
 * @name testKey
 */
var testKey = function() {};


/**
 * Race a Canopy Task against a timeout.
 *
 * Runs `task` (a `Task Never a`). If `task` completes within `timeoutMs`
 * milliseconds, the result is wrapped in `Just`. If the timeout fires first,
 * `Nothing` is returned.
 *
 * The callback is guaranteed to be called exactly once. The implementation
 * cancels the pending timer/task after whichever side wins the race.
 *
 * @canopy-type Float -> Task Never a -> Task Never (Maybe a)
 * @name raceWithTimeout
 */
var raceWithTimeout = F2(function(timeoutMs, task)
{
	return _Scheduler_binding(function(callback)
	{
		var done = false;

		// Spawn the task process, capturing its process ID so we can kill it on timeout
		var taskProcess = _Scheduler_rawSpawn(
			_Scheduler_andThen(function(result) {
				if (!done) {
					done = true;
					clearTimeout(timerId);
					callback(_Scheduler_succeed(_Maybe_Just(result)));
				}
				return _Scheduler_succeed(_Utils_Tuple0);
			}, task)
		);

		var timerId = setTimeout(function() {
			if (!done) {
				done = true;
				// Kill the spawned task so it doesn't call back later
				_Scheduler_kill(taskProcess);
				callback(_Scheduler_succeed(_Maybe_Nothing));
			}
		}, timeoutMs);
	});
});
