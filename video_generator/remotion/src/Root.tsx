import React from 'react';
import { Composition, Folder } from 'remotion';
import { calcCampaignDurationFrames, ShortAdTemplate } from './compositions/ShortAdTemplate';
import { calcPromo72sDuration, RafiqPromo72s } from './compositions/RafiqPromo72s';
import { CAMPAIGNS } from './data/campaigns';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Master-Promo-16-9">
        <Composition
          id="rafiq-promo-72s"
          component={RafiqPromo72s}
          durationInFrames={calcPromo72sDuration()}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>

      <Folder name="Vertical-Reels-TikTok-9-16">
        {CAMPAIGNS.map((campaign) => {
          const totalDurationInFrames = calcCampaignDurationFrames(campaign);

          return (
            <Composition
              key={`vertical-${campaign.id}`}
              id={`vertical-${campaign.id}`}
              component={ShortAdTemplate}
              durationInFrames={totalDurationInFrames}
              fps={30}
              width={1080}
              height={1920}
              defaultProps={campaign}
            />
          );
        })}
      </Folder>

      <Folder name="Horizontal-Facebook-YouTube-16-9">
        {CAMPAIGNS.map((campaign) => {
          const totalDurationInFrames = calcCampaignDurationFrames(campaign);

          return (
            <Composition
              key={`horizontal-${campaign.id}`}
              id={`horizontal-${campaign.id}`}
              component={ShortAdTemplate}
              durationInFrames={totalDurationInFrames}
              fps={30}
              width={1920}
              height={1080}
              defaultProps={campaign}
            />
          );
        })}
      </Folder>
    </>
  );
};
