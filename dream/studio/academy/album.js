// The school collection is hung in the exhibition gallery. Other rooms
// commission an album leaf appropriate to their use. Slot order matches
// the three-by-three Ming-style album texture, read left to right.
export const albumLeaves = [
 ['River beneath the pass','A covered bridge marks the crossing between two banks. Follow the white water upstream until it disappears into the ink wash.'],
 ['Tea in flower','A tea branch carries both unopened buds and white flowers. The leaves lean away from the heavier buds.'],
 ['A circle of stars','Gold points and arcs share a field of indigo. The instrument beside the sky chart makes you think about the hand that traced each circle.'],
 ['Rain in bamboo','The black joints interrupt two long strokes. Look between the stalks for the stone that anchors the composition.'],
 ['Pavilions above the ford','A small vermilion roof provides a measure for the blue-green peaks above it.'],
 ['Celadon and twig','A twig of peony breaks the carefully balanced silhouettes of the glazed vessels.'],
 ['Plum in winter','The two birds settle the weight of the branch. The open paper around the blossom gives a tiny bud room to be seen.'],
 ['How the bridge bears weight','Fine ruled lines expose the timber members above the current. Follow one beam from the roof to its support.'],
 ['Lotus at the waterside','An open flower, a curled leaf and a seed head give three different moments on one stem. Look for the dragonfly.']
];
const hangs = {
 veranda:[1,8,3,6,5,4,0], library:[0,7], foyer:[4], ink:[3,7], fold:[2,7],
 lecture:[0,3,4,6,7], commons:[5], lab:[1,7], lexicon:[3,6], script:[7,3],
 arrival:[6,0], registrar:[7,4], pavilion:[1,8], commune:[4,6], shed:[1],
 stars:[2], press:[7], axioms:[3], fog:[0], sorting:[7]
};
export function hangingAt(room,ordinal,original) {
 if(room==='gallery')return {slot:original,folio:null};
 const options=hangs[room];
 if(!options)throw new Error('Choose paintings for '+room);
 const slot=options[ordinal%options.length];
 return {slot,folio:'album-'+slot};
}
