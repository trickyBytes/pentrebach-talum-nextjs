import type { Metadata } from 'next';
import CottagePage from '../components/CottagePage';
import { llaethdy } from '../data/llaethdy';
import { LLAETHDY_ROOMS } from '../experiments/popty-svg/llaethdy';

export const metadata: Metadata = {
    title: 'Llaethdy | Pentrebach Cottages',
    description: llaethdy.tagline,
};

export default function LlaethdyPage() {
    return <CottagePage cottage={llaethdy} rooms={LLAETHDY_ROOMS} />;
}
