import { ROOMS, RoomSvg } from '../popty-svg/rooms';

export const metadata = { title: 'Ty Popty, room by room' };

export default function PoptyRoomsPage() {
  return (
    <section className="popty-rooms">
      <header className="popty-rooms__head">
        <p className="popty-rooms__eyebrow">Experiment</p>
        <h1 className="popty-rooms__title">Ty Popty, room by room</h1>
      </header>
      <div className="popty-rooms__grid">
        {ROOMS.map((room) => (
          <figure key={room.id} className="popty-rooms__card" id={room.id}>
            <RoomSvg def={room} />
            <figcaption>{room.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
