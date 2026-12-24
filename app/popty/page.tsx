import type { Metadata } from 'next';
import CottagePage from '../components/CottagePage';
import { popty } from '../data/popty';
import { HouseSvg } from '../experiments/popty-svg/house';
import { ROOMS } from '../experiments/popty-svg/rooms';

export const metadata: Metadata = {
    title: 'Y Popty | Pentrebach Cottages',
    description: popty.tagline,
};

export default function PoptyPage() {
    return <CottagePage cottage={popty} house={<HouseSvg />} rooms={ROOMS} />;
}
