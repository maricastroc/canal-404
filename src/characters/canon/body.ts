import type { BodyModel } from "./types";

export const KID_BODY: BodyModel = {
  pelvisHeight: 62,
  torso: 51,
  neckToChin: 11.6,
  arm: { upper: 23, fore: 21, w: [6.4, 5.6, 5], hand: 15 },
  leg: { thigh: 30, shin: 25, w: [8, 7, 6.2], ankle: 7, foot: 24 },
  views: {
    front: { shoulder: { near: [19, 4], far: [-19, 4] }, hip: { near: [9, 0], far: [-9, 0] }, chest: [-24, 24], hem: [-24, 24], neck: 0 },
    threeQuarter: { shoulder: { near: [-15, 4], far: [14, 3] }, hip: { near: [-7, 0], far: [6, -1] }, chest: [-20, 19], hem: [-20, 19], neck: 2 },
    profile: { shoulder: { near: [-1, 5], far: [-3, 4] }, hip: { near: [0, 0], far: [-2, -1] }, chest: [-13, 15], hem: [-13, 14], neck: 2 },
    back: { shoulder: { near: [19, 4], far: [-19, 4] }, hip: { near: [9, 0], far: [-9, 0] }, chest: [-24, 24], hem: [-24, 24], neck: 0 },
  },
};
