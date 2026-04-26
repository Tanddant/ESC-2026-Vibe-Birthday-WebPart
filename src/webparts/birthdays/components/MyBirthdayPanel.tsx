import * as React from "react";
import {
  ActionButton,
  DatePicker,
  DefaultButton,
  DayOfWeek,
  MessageBar,
  MessageBarType,
  PrimaryButton,
  Separator,
  Stack,
  Text,
} from "@fluentui/react";
import { GraphFI } from "@pnp/graph";
import { BirthdayService, formatDisplayDate, OPTED_OUT_SENTINEL } from "../services/BirthdayService";
import styles from "./Birthdays.module.scss";

interface IMyBirthdayPanelProps {
  graph: GraphFI;
  myBirthdayRaw: string | undefined;
  onBirthdayChanged: (newRaw: string | undefined) => void;
}

type PanelMode = "view" | "edit";

function parseDateFromRaw(raw: string | undefined): Date | undefined {
  if (!raw || raw.startsWith(OPTED_OUT_SENTINEL)) return undefined;
  const d = new Date(raw);
  return new Date(d.getUTCFullYear() || 2000, d.getUTCMonth(), d.getUTCDate());
}

export const MyBirthdayPanel: React.FC<IMyBirthdayPanelProps> = ({
  graph,
  myBirthdayRaw,
  onBirthdayChanged,
}) => {
  const [mode, setMode] = React.useState<PanelMode>("view");
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(undefined);
  const [isSaving, setIsSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: MessageBarType; text: string } | undefined>(undefined);

  const service = React.useMemo(() => new BirthdayService(graph), [graph]);

  const isOptedOut = myBirthdayRaw?.startsWith(OPTED_OUT_SENTINEL) ?? false;
  const hasDate = !!myBirthdayRaw && !isOptedOut;

  const showFeedback = (type: MessageBarType, text: string): void => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(undefined), 4000);
  };

  const handleSave = async (): Promise<void> => {
    if (!selectedDate) return;
    setIsSaving(true);
    try {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");
      const isoDate = `${year}-${month}-${day}`;
      await service.setMyBirthday(isoDate);
      onBirthdayChanged(isoDate);
      setMode("view");
      showFeedback(MessageBarType.success, "Birthday saved!");
    } catch {
      showFeedback(MessageBarType.error, "Could not save your birthday. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOptOut = async (): Promise<void> => {
    setIsSaving(true);
    try {
      await service.setMyBirthday(OPTED_OUT_SENTINEL);
      onBirthdayChanged(OPTED_OUT_SENTINEL);
      showFeedback(MessageBarType.success, "You've opted out of the birthday list.");
    } catch {
      showFeedback(MessageBarType.error, "Could not update your settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const openEdit = (prefill?: Date): void => {
    setSelectedDate(prefill);
    setMode("edit");
  };

  const handleCancel = (): void => {
    setMode("view");
    setSelectedDate(undefined);
  };

  return (
    <div className={styles.myBirthdayPanel}>
      <Separator>My Birthday</Separator>

      {feedback && (
        <MessageBar
          messageBarType={feedback.type}
          isMultiline={false}
          onDismiss={() => setFeedback(undefined)}
          styles={{ root: { marginBottom: 8 } }}
        >
          {feedback.text}
        </MessageBar>
      )}

      {mode === "view" && (
        <>
          {myBirthdayRaw === undefined && (
            <Stack tokens={{ padding: "4px 0" }}>
              <Text variant="small" className={styles.myBirthdayHint}>
                Add your birthday to appear in the list.
              </Text>
              <DefaultButton
                text="Add my birthday"
                iconProps={{ iconName: "AddFriend" }}
                onClick={() => openEdit()}
                styles={{ root: { marginTop: 8, width: "fit-content" } }}
              />
            </Stack>
          )}

          {isOptedOut && (
            <Stack tokens={{ padding: "4px 0" }}>
              <Text variant="small" className={styles.myBirthdayHint}>
                You are opted out of the birthday list.
              </Text>
              <DefaultButton
                text="Opt back in"
                iconProps={{ iconName: "ContactInfo" }}
                onClick={() => openEdit()}
                styles={{ root: { marginTop: 8, width: "fit-content" } }}
              />
            </Stack>
          )}

          {hasDate && myBirthdayRaw && (
            <Stack horizontal verticalAlign="center" tokens={{ childrenGap: 12 }}>
              <Text variant="medium">
                🎂 {formatDisplayDate(myBirthdayRaw)}
              </Text>
              <ActionButton
                iconProps={{ iconName: "Edit" }}
                text="Change"
                onClick={() => openEdit(parseDateFromRaw(myBirthdayRaw))}
                disabled={isSaving}
              />
              <ActionButton
                iconProps={{ iconName: "Hide" }}
                text="Opt out"
                onClick={handleOptOut}
                disabled={isSaving}
              />
            </Stack>
          )}
        </>
      )}

      {mode === "edit" && (
        <Stack tokens={{ childrenGap: 12 }}>
          <DatePicker
            label="Your birthday"
            firstDayOfWeek={DayOfWeek.Monday}
            placeholder="Select a date..."
            value={selectedDate}
            onSelectDate={d => setSelectedDate(d ?? undefined)}
            showGoToToday={false}
            allowTextInput={false}
          />
          <Stack horizontal tokens={{ childrenGap: 8 }}>
            <PrimaryButton
              text="Save"
              onClick={handleSave}
              disabled={!selectedDate || isSaving}
            />
            <DefaultButton
              text="Cancel"
              onClick={handleCancel}
              disabled={isSaving}
            />
          </Stack>
        </Stack>
      )}
    </div>
  );
};
