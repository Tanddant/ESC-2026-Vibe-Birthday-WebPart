import * as React from "react";
import { Persona, PersonaSize, Stack, Text } from "@fluentui/react";
import { IBirthdayEntry } from "../models/IBirthdayModels";
import styles from "./Birthdays.module.scss";

interface IBirthdayCardProps {
  entry: IBirthdayEntry;
}

function countdownLabel(daysUntil: number): string {
  if (daysUntil === 0) return "Today!";
  if (daysUntil === 1) return "Tomorrow";
  return `In ${daysUntil} days`;
}

export const BirthdayCard: React.FC<IBirthdayCardProps> = ({ entry }) => (
  <div className={`${styles.birthdayCard} ${entry.isToday ? styles.isToday : ""}`}>
    <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 12 }}>
      <Persona
        text={entry.displayName}
        imageInitials={entry.photoInitials}
        imageUrl={entry.photoUrl}
        size={PersonaSize.size48}
        hidePersonaDetails
      />
      <Stack>
        <Text variant="mediumPlus" className={styles.personName}>{entry.displayName}</Text>
        <Stack horizontal tokens={{ childrenGap: 6 }} verticalAlign="center">
          <Text variant="small" className={styles.dateLabel}>{entry.displayDate}</Text>
          <Text variant="small" className={styles.dot}>·</Text>
          <Text
            variant="small"
            className={`${styles.countdown} ${entry.isToday ? styles.countdownToday : ""}`}
          >
            {countdownLabel(entry.daysUntil)}
          </Text>
        </Stack>
      </Stack>
    </Stack>
  </div>
);
