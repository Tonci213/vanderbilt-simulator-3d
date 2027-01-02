// Fixed training trips use the same street centreline as the live planner.
// Only collinear samples are omitted. The simulator still checks vehicle
// clearance against the active scene before driving either route.
const shared = [
 [353.96701501, 189.817721706],
 [353.612112042, 192.720023712],
 [340.822638358, 297.309497396],
 [340.46576419, 300.22825898],
 [326.90478858, 416.716063858],
 [326.56575919, 419.62830193],
 [315.403994484, 515.522419577],
 [315.062767935, 518.455365017],
 [313.209434602, 536.162031684],
 [312.420261953, 537.418629314],
 [209.021956868, 525.257612365],
 [207.693032285, 524.247728313],
 [224.066841809, 388.219156884],
 [230.146501364, 337.708999541]
];
export const fromPickup = [
 [366.891605174, 82.998049574],
 ...shared
];
export const fromBridge = [
 [366.53258878, 85.965262689],
 ...shared
];
