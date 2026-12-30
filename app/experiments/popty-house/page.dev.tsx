import { HouseSvg } from '../popty-svg/house';

export const metadata = { title: 'Ty Popty, both floors' };

export default function PoptyHousePage() {
  return (
    <section className="popty-rooms">
      <header className="popty-rooms__head">
        <p className="popty-rooms__eyebrow">Experiment</p>
        <h1 className="popty-rooms__title">Ty Popty, both floors</h1>
      </header>
      <figure className="popty-rooms__house" id="house">
        <HouseSvg />
      </figure>
    </section>
  );
}
