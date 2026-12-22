# Tokens camera studies

Dolly + focus follows one network for 42 seconds. The camera pulls back and slows as each fork opens, then moves closer along the connection to the next branch. The drawing and camera travel continue through the return to Azure.

## How to read the network

Solid lines follow real token references. For example, `button.bg-primary-default` uses `color.control-brand`, which references `color.azure.700`. A dotted line follows the same component to another property, such as `button.padding-x-md`. The camera can follow a reference in either direction.

Front and Readable are the defaults. A small light travels along each solid line. When it reaches the node, a single thin ripple expands to just over twice the node’s diameter and fades over about 0.8 seconds. The glow fades beneath it. Dotted lines stay neutral.

## Timeline

The desktop and phone cameras follow the same path. In portrait layouts the forks spread farther apart vertically to give the labels room. Each row starts near a primitive. The next branch starts drawing while the current one is still in view.

| Time   | Primitive         | Main connection to the next branch       | Next primitive    |
| ------ | ----------------- | ---------------------------------------- | ----------------- |
| 0 s    | `color.azure.700` | Button fill to horizontal padding        | `spacing.16`      |
| 8.4 s  | `spacing.16`      | Tooltip margin to corner radius          | `borderRadius.8`  |
| 16.8 s | `borderRadius.8`  | Snackbar control radius to success icon  | `color.green.700` |
| 25.2 s | `color.green.700` | Badge success dot to danger dot         | `color.red.700`   |
| 33.6 s | `color.red.700`   | Checkbox error description to focus ring | `color.azure.700` |

The camera moves in for the Button connection, descends past Chip, then turns left towards Snackbar. It pulls back for the success branch and climbs through Badge and Checkbox on the return to Azure. On wide screens, secondary connections through Switch, Tab and Badge draw alongside the main route.

Switch between Front and Perspective to compare the same moment in the shot. Perspective tilts the network beneath the camera. The angle changes gradually through the turns. Readable and Dramatic control the range of the zoom and the strength of the blur independently of the viewing angle.

## What stays still

The title, introduction, explorer and comparison controls stay outside the camera. Labels face the reader. An ellipsis in the middle of a long name preserves its prefix and ending. The explorer and screen reader descriptions keep the full paths. Reduced motion presents the full Azure branch as a still drawing.

## Feel check

Watch the first four seconds. The button fill and padding should share the frame while a new line grows toward `space.md`. Around 10 seconds, check that `spacing.16`, `space.md`, Tab and Tooltip are readable together as the camera drifts. Watch from 37 seconds through the loop. The Checkbox connection should lead into the returning Azure branch without a jump.
