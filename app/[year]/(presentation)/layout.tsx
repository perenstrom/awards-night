import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { yearParam } from '@/lib/yearParam';
import { getBettingData } from '@/lib/getBettingData';
import { getNominationData } from '@/lib/getNominationData';
import { getLoggedInPlayerGroups } from '@/lib/presentationGroups';
import { NominationData } from '@/types/nominations';
import { NominationsWrapper } from '@/components/presentationMode/NominationsWrapper';
import { NominationsPoller } from '@/components/presentationMode/NominationsPoller';
import { GroupSelector } from '@/components/presentationMode/GroupSelector';
import { SidebarHeading } from '@/components/presentationMode/SidebarHeading';
import { CategoryNavList } from '@/components/presentationMode/CategoryNavList';
import {
  Leaderboard,
  LeaderboardSkeleton
} from '@/components/presentationMode/Leaderboard';
import { SelectedGroupLeaderboard } from '@/components/presentationMode/SelectedGroupLeaderboard';

interface Props {
  params: Promise<{ year: string }>;
  children: React.ReactNode;
}

const GroupLeaderboards = async ({
  nominationData
}: {
  nominationData: NominationData;
}) => {
  const groups = await getLoggedInPlayerGroups();
  const leaderboards = await Promise.all(
    groups.map(async (group) => {
      const { players } = await getBettingData(nominationData, group.id);
      return [
        group.slug,
        <Leaderboard
          key={group.slug}
          players={players}
          bettingOpen={nominationData.year.bettingOpen}
          completedCategoriesCount={nominationData.meta.completedCategories}
        />
      ];
    })
  );

  return (
    <SelectedGroupLeaderboard
      leaderboardsByGroupSlug={Object.fromEntries(leaderboards)}
      defaultGroupSlug={groups[0].slug}
    />
  );
};

const PlayerGroupSelector = async ({ year }: { year: number }) => {
  const groups = await getLoggedInPlayerGroups();
  if (groups.length < 2) return null;

  return <GroupSelector groups={groups} year={year} />;
};

const Presentation = async ({ params, children }: Props) => {
  const parsedParams = z.object({ year: yearParam }).safeParse(await params);
  if (parsedParams.success === false) notFound();

  const nominationData = await getNominationData(parsedParams.data.year);
  if (!nominationData) notFound();
  const { year } = nominationData;

  const categories = Object.values(nominationData.categories);
  const completedCategories = categories
    .filter((category) => category.decided)
    .sort((a, b) => a.name.localeCompare(b.name));
  const upcomingCategories = categories
    .filter((category) => !category.decided)
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <NominationsPoller
      bettingOpen={year.bettingOpen}
      awardsFinished={year.awardsFinished}
    >
      <NominationsWrapper>
        <div className="flex basis-[20em] grow-0 flex-col overflow-hidden border-r-[0.5px] border-solid border-sidebar-border bg-background-grey-1 px-4 pb-4 pt-8">
          <div className="flex flex-1 flex-col">
            <Suspense
              fallback={<LeaderboardSkeleton bettingOpen={year.bettingOpen} />}
            >
              <GroupLeaderboards nominationData={nominationData} />
            </Suspense>
            {!!completedCategories.length && (
              <>
                <SidebarHeading>Completed categories</SidebarHeading>
                <CategoryNavList
                  categories={completedCategories}
                  year={year.year}
                />
              </>
            )}
            {!!upcomingCategories.length && (
              <>
                <SidebarHeading>Upcoming categories</SidebarHeading>
                <CategoryNavList
                  categories={upcomingCategories}
                  year={year.year}
                />
              </>
            )}
          </div>
          <Suspense fallback={null}>
            <PlayerGroupSelector year={year.year} />
          </Suspense>
        </div>
        {children}
      </NominationsWrapper>
    </NominationsPoller>
  );
};

export default function PresentationLayout(props: Props) {
  return (
    <Suspense>
      <Presentation {...props} />
    </Suspense>
  );
}
