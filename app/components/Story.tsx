import Image from 'next/image';
import ParallaxGroup from './ParallaxGroup';

const photo = (n: string) => `/img/house-grnds/8702441-Stills-exterior${n}(1).jpg`;

/**
 * Homepage welcome band, after the template's "welcome to paradise" section:
 * sage background, text on the left with a small framed photo and a link to the
 * beach directions, and a tall photo on the right that drifts as the page scrolls.
 */
export default function Story() {
    return (
        <section className="story">
            <div className="story__text">
                <div className="story__inner">
                    <p className="story__eyebrow">Welcome to Pentrebach</p>
                    <h3 className="story__title">Two old stone cottages, a short walk from the beach</h3>
                    <p className="story__body">
                        Y Popty and Llaethdy sit in the gardens at Pentrebach, on the edge of Eryri. Wander down the lane to the sand, watch the sun go down over the sea, then come back to the fire or the conservatory.
                    </p>
                    <div className="story__thumb">
                        <Image src={photo('21')} alt="A red garden gate in an old stone wall" fill sizes="12rem" className="story__thumb-img" />
                    </div>
                    <a href="#getting-there" className="story__link">
                        <img src="/img/66a8c4268dad82efb9a0c0b4_Maps.png" alt="" width={22} />
                        A 10 minute walk to the beach
                    </a>
                </div>
            </div>
            <ParallaxGroup className="story__media">
                <div className="story__parallax" data-parallax>
                    <Image src={photo('27')} alt="The tree-lined lane from the cottages" fill sizes="(max-width: 767px) 100vw, 50vw" className="story__img" />
                </div>
            </ParallaxGroup>
        </section>
    );
}
