import * as React from "react";
import { Stack, Text } from "@fluentui/react";
import { IBirthdayEntry } from "../models/IBirthdayModels";
import { BirthdayCard } from "./BirthdayCard";
import styles from "./Birthdays.module.scss";

interface IBirthdayListProps {
  entries: IBirthdayEntry[];
  numberOfBirthdays: number;
  fetchPhoto: (userId: string) => Promise<string | undefined>;
}

export const BirthdayList: React.FC<IBirthdayListProps> = ({ entries, numberOfBirthdays, fetchPhoto }) => {
  const visible = entries.slice(0, numberOfBirthdays);
  const todayEntries = visible.filter(e => e.isToday);
  const upcomingEntries = visible.filter(e => !e.isToday);

  if (visible.length === 0) {
    return (
      <Stack horizontalAlign="center" tokens={{ padding: 24 }}>
        <Text variant="large" className={styles.emptyIcon}>🎂</Text>
        <Text variant="medium" className={styles.emptyText}>No upcoming birthdays found</Text>
        <Text variant="small" className={styles.emptySubText}>
          Ask your colleagues to add their birthday below!
        </Text>
      </Stack>
    );
  }

  return (
    <Stack tokens={{ childrenGap: 0 }}>
      {todayEntries.length > 0 && (
        <div className={styles.todaySection}>
          <Text variant="small" className={styles.sectionLabel}>🎉 Today</Text>
          {todayEntries.map(e => <BirthdayCard key={e.userId} entry={e} fetchPhoto={fetchPhoto} />)}
        </div>
      )}
      {upcomingEntries.length > 0 && (
        <div>
          {todayEntries.length > 0 && (
            <Text variant="small" className={styles.sectionLabel}>Upcoming</Text>
          )}
          {upcomingEntries.map(e => <BirthdayCard key={e.userId} entry={e} fetchPhoto={fetchPhoto} />)}
        </div>
      )}
    </Stack>
  );
};
