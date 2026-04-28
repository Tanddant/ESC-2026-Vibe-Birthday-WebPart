import * as React from "react";
import { MessageBar, MessageBarType, Stack, Text } from "@fluentui/react";
import { IBirthdaysProps, IBirthdayEntry, IUserBirthday } from "../models/IBirthdayModels";
import { BirthdayService, enrichAndSort } from "../services/BirthdayService";
import { BirthdayList } from "./BirthdayList";
import { LoadingState } from "./LoadingState";
import { MyBirthdayPanel } from "./MyBirthdayPanel";
import styles from "./Birthdays.module.scss";

const Birthdays: React.FC<IBirthdaysProps> = ({ graph, numberOfBirthdays, isDarkTheme }) => {
  const [entries, setEntries] = React.useState<IBirthdayEntry[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [fetchError, setFetchError] = React.useState<string | undefined>(undefined);
  const [myBirthdayRaw, setMyBirthdayRaw] = React.useState<string | undefined>(undefined);
  const [myBirthdayLoaded, setMyBirthdayLoaded] = React.useState(false);

  const serviceRef = React.useRef<BirthdayService | undefined>(undefined);

  const getService = (): BirthdayService => {
    if (!serviceRef.current) {
      serviceRef.current = new BirthdayService(graph);
    }
    return serviceRef.current;
  };

  const applyUsers = (users: IUserBirthday[]): void => {
    setEntries(enrichAndSort(users, new Date()));
  };

  React.useEffect(() => {
    const service = getService();
    let cancelled = false;

    const loadData = async (): Promise<void> => {
      const cached = service.readCache();

      if (cached) {
        if (!cancelled) {
          applyUsers(cached.users);
          setIsLoading(false);
        }
        return;
      }

      try {
        const fresh = await service.fetchAllUsersWithBirthdays();
        if (!cancelled) {
          service.writeCache(fresh);
          applyUsers(fresh);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : "Unknown error";
          setFetchError(`Could not load birthday data: ${message}`);
          setIsLoading(false);
        }
      }
    };

    const loadMyBirthday = async (): Promise<void> => {
      try {
        const raw = await service.getMyBirthday();
        if (!cancelled) {
          setMyBirthdayRaw(raw);
          setMyBirthdayLoaded(true);
        }
      } catch {
        if (!cancelled) setMyBirthdayLoaded(true);
      }
    };

    Promise.all([
      loadData().catch(() => undefined),
      loadMyBirthday().catch(() => undefined),
    ]).catch(() => undefined);

    return () => { cancelled = true; };
  }, []);

  const handleBirthdayChanged = (newRaw: string | undefined): void => {
    setMyBirthdayRaw(newRaw);
    const service = getService();
    service.clearCache();

    service.fetchAllUsersWithBirthdays()
      .then(fresh => {
        service.writeCache(fresh);
        applyUsers(fresh);
      })
      .catch(() => undefined);
  };

  return (
    <div className={`${styles.container} ${isDarkTheme ? styles.dark : ""}`}>
      <Stack tokens={{ childrenGap: 0 }}>
        <div className={styles.header}>
          <Text variant="xLarge" className={styles.title}>Upcoming Birthdays</Text>
        </div>

        {fetchError && (
          <MessageBar
            messageBarType={MessageBarType.error}
            isMultiline={false}
            onDismiss={() => setFetchError(undefined)}
            styles={{ root: { marginBottom: 12 } }}
          >
            {fetchError}
          </MessageBar>
        )}

        <div className={styles.listSection}>
          {isLoading
            ? <LoadingState />
            : <BirthdayList entries={entries} numberOfBirthdays={numberOfBirthdays} fetchPhoto={userId => getService().fetchPhotoForUser(userId)} />
          }
        </div>

        {myBirthdayLoaded && (
          <MyBirthdayPanel
            graph={graph}
            myBirthdayRaw={myBirthdayRaw}
            onBirthdayChanged={handleBirthdayChanged}
          />
        )}
      </Stack>
    </div>
  );
};

export default Birthdays;
