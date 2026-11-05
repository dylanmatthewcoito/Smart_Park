import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PILOT_LOTS, SAMPLE_SEARCHERS } from './pilot.config';

type ParkingStatus = 'arrived' | 'searching' | 'parked';

export default function App() {
  const [parkingStatus, setParkingStatus] = useState<ParkingStatus>('arrived');
  const [parkedLot, setParkedLot] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    'not-checked' | 'checking' | 'ready' | 'denied' | 'error'
  >('not-checked');
  const [locationMessage, setLocationMessage] = useState('');

  const availableCount = useMemo(
    () =>
      PILOT_LOTS.reduce(
        (total, lot) =>
          total + Math.max(0, lot.sampleLikelyOpen - (parkedLot === lot.id ? 1 : 0)),
        0,
      ),
    [parkedLot],
  );
  const searcherCount =
    SAMPLE_SEARCHERS + (parkingStatus === 'searching' ? 1 : 0);

  const enableLocation = async () => {
    setLocationStatus('checking');
    setLocationMessage('');

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationStatus('denied');
        setLocationMessage(
          'Location is off. You can still explore the demo; enable location in device settings to continue.',
        );
        return;
      }

      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocationStatus('ready');
      setLocationMessage(
        'Location permission is ready on this device. Lot-boundary matching will be available once the pilot map is configured.',
      );
    } catch (error) {
      setLocationStatus('error');
      setLocationMessage(
        error instanceof Error
          ? `Could not check location: ${error.message}`
          : 'Could not check location. Please try again.',
      );
    }
  };

  const toggleSearching = () => {
    setParkingStatus((current) =>
      current === 'searching' ? 'arrived' : 'searching',
    );
    setParkedLot(null);
  };

  const markParked = (lotId: string) => {
    setParkedLot(lotId);
    setParkingStatus('parked');
  };

  const finishParking = () => {
    setParkingStatus('arrived');
    setParkedLot(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>P</Text>
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandName}>SMART PARK</Text>
            <Text style={styles.brandCaption}>FACILITY PILOT</Text>
          </View>
          <View style={styles.demoBadge}>
            <View style={styles.demoDot} />
            <Text style={styles.demoBadgeText}>DEMO MODE</Text>
          </View>
        </View>

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>WELCOME TO THE SITE</Text>
          <Text style={styles.title}>Find a place.{'\n'}Get on with your day.</Text>
          <Text style={styles.subtitle}>
            See which parking lots are most likely to have room.
          </Text>
        </View>

        <View style={styles.demoNotice}>
          <Text style={styles.noticeIcon}>i</Text>
          <Text style={styles.demoNoticeText}>
            Example estimates only. This pilot preview is not connected to live
            parking data.
          </Text>
        </View>

        <View style={styles.metricsCard}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>LIKELY OPEN</Text>
            <View style={styles.metricValueRow}>
              <Text style={styles.metricValue}>{availableCount}</Text>
              <Text style={styles.metricUnit}>spaces*</Text>
            </View>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>LOOKING NOW</Text>
            <View style={styles.metricValueRow}>
              <Text style={styles.metricValue}>{searcherCount}</Text>
              <Text style={styles.metricUnit}>drivers*</Text>
            </View>
          </View>
          <Text style={styles.metricFootnote}>
            *Illustrative sample counts · no stall totals configured
          </Text>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Choose a parking lot</Text>
            <Text style={styles.sectionSubtitle}>
              Ranked by sample availability
            </Text>
          </View>
          <Text style={styles.lotCount}>10 LOTS</Text>
        </View>

        <View style={styles.lotGrid}>
          {PILOT_LOTS.map((lot) => {
            const isSelected = parkedLot === lot.id;
            const count = Math.max(
              0,
              lot.sampleLikelyOpen - (isSelected ? 1 : 0),
            );
            const isBusy = count === 0;

            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Lot ${lot.id}, ${count} likely open in sample`}
                key={lot.id}
                onPress={() => markParked(lot.id)}
                style={({ pressed }) => [
                  styles.lotCard,
                  isSelected && styles.lotCardSelected,
                  pressed && styles.lotCardPressed,
                ]}
              >
                <View style={styles.lotCardTop}>
                  <Text style={styles.lotLetter}>{lot.id}</Text>
                  <View
                    style={[
                      styles.lotAvailabilityDot,
                      isBusy ? styles.busyDot : styles.openDot,
                    ]}
                  />
                </View>
                <Text style={styles.lotName}>Lot {lot.id}</Text>
                <Text style={styles.lotHint}>{lot.areaHint}</Text>
                <View style={styles.lotCardBottom}>
                  <Text
                    style={[
                      styles.lotCountValue,
                      isBusy && styles.busyText,
                    ]}
                  >
                    {isBusy ? 'Full' : `~${count} likely`}
                  </Text>
                  <Text style={styles.lotCountUnit}>
                    {isBusy ? 'in sample' : 'open*'}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.gateCard}>
          <View style={styles.gateIcon}>
            <Text style={styles.gateIconText}>↗</Text>
          </View>
          <View style={styles.gateCopy}>
            <Text style={styles.gateTitle}>Main gate & exit</Text>
            <Text style={styles.gateSubtitle}>
              Gate QR check-in can be added for the live pilot.
            </Text>
          </View>
          <Text style={styles.gateChevron}>›</Text>
        </View>

        <View style={styles.actionPanel}>
          {parkingStatus === 'parked' ? (
            <>
              <View style={styles.statusRow}>
                <View style={styles.statusCheck}>
                  <Text style={styles.statusCheckText}>✓</Text>
                </View>
                <View style={styles.statusCopy}>
                  <Text style={styles.statusTitle}>Marked parked</Text>
                  <Text style={styles.statusSubtitle}>
                    Lot {parkedLot} · only updates this demo on your device
                  </Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={finishParking}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.secondaryButtonText}>I’ve left</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={toggleSearching}
              style={({ pressed }) => [
                styles.primaryButton,
                parkingStatus === 'searching' && styles.searchingButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>
                {parkingStatus === 'searching'
                  ? 'Stop searching'
                  : 'I’m looking for parking'}
              </Text>
              <Text style={styles.primaryButtonArrow}>→</Text>
            </Pressable>
          )}
          <Text style={styles.actionCaption}>
            {parkingStatus === 'searching'
              ? 'You’re counted as searching on this device only.'
              : 'Tap a lot above to try the parked flow.'}
          </Text>
        </View>

        <View style={styles.locationCard}>
          <View style={styles.locationHeader}>
            <View style={styles.locationPin}>
              <Text style={styles.locationPinText}>⌖</Text>
            </View>
            <View style={styles.locationCopy}>
              <Text style={styles.locationTitle}>On-site location</Text>
              <Text style={styles.locationSubtitle}>
                Optional · requested only when you tap below
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={locationStatus === 'checking'}
            onPress={enableLocation}
            style={({ pressed }) => [
              styles.locationButton,
              pressed && styles.locationButtonPressed,
            ]}
          >
            {locationStatus === 'checking' ? (
              <ActivityIndicator color="#18332D" />
            ) : (
              <Text style={styles.locationButtonText}>
                {locationStatus === 'ready'
                  ? 'Check location again'
                  : 'Enable location'}
              </Text>
            )}
          </Pressable>
          {locationMessage ? (
            <Text
              accessibilityLiveRegion="polite"
              style={[
                styles.locationMessage,
                locationStatus === 'error' && styles.errorMessage,
              ]}
            >
              {locationMessage}
            </Text>
          ) : null}
        </View>

        <View style={styles.privacyFooter}>
          <Text style={styles.privacyTitle}>No account. No location history.</Text>
          <Text style={styles.privacyText}>
            This preview stores no identity or location data. Live sharing,
            gate check-in, and on-site detection are not connected yet.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F5F0',
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#C6F074',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkText: {
    color: '#18332D',
    fontSize: 21,
    fontWeight: '900',
  },
  brandCopy: {
    marginLeft: 10,
  },
  brandName: {
    color: '#19332F',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  brandCaption: {
    color: '#77847C',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.35,
    marginTop: 3,
  },
  demoBadge: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: '#E5EADF',
  },
  demoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#789A4A',
    marginRight: 6,
  },
  demoBadgeText: {
    color: '#52614E',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  intro: {
    marginBottom: 19,
  },
  eyebrow: {
    color: '#71816F',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 9,
  },
  title: {
    color: '#19332F',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1.2,
    lineHeight: 39,
  },
  subtitle: {
    color: '#68756E',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 9,
  },
  demoNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2E7',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 13,
  },
  noticeIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    overflow: 'hidden',
    textAlign: 'center',
    color: '#FFFFFF',
    backgroundColor: '#82956C',
    fontSize: 12,
    fontWeight: '800',
    marginRight: 8,
  },
  demoNoticeText: {
    flex: 1,
    color: '#56614F',
    fontSize: 11,
    lineHeight: 16,
  },
  metricsCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#19332F',
    borderRadius: 19,
    paddingHorizontal: 18,
    paddingTop: 17,
    paddingBottom: 13,
    marginBottom: 27,
  },
  metric: {
    flex: 1,
  },
  metricLabel: {
    color: '#B3C4B8',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 7,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  metricValue: {
    color: '#F4F7F1',
    fontSize: 31,
    lineHeight: 36,
    fontWeight: '800',
  },
  metricUnit: {
    color: '#D5DED5',
    fontSize: 11,
    marginLeft: 5,
  },
  metricDivider: {
    width: 1,
    backgroundColor: '#3C554B',
    marginHorizontal: 15,
    marginBottom: 7,
  },
  metricFootnote: {
    flexBasis: '100%',
    color: '#AABAB0',
    fontSize: 9,
    marginTop: 9,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    color: '#1C3530',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    color: '#77847D',
    fontSize: 11,
    marginTop: 4,
  },
  lotCount: {
    color: '#6E7D73',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    paddingBottom: 2,
  },
  lotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: 16,
  },
  lotCard: {
    width: '48.5%',
    minHeight: 142,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5EAE1',
    padding: 13,
  },
  lotCardSelected: {
    borderColor: '#83A94D',
    backgroundColor: '#F7FBEF',
  },
  lotCardPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  lotCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lotLetter: {
    color: '#19332F',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  lotAvailabilityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  openDot: {
    backgroundColor: '#85B552',
  },
  busyDot: {
    backgroundColor: '#D99A70',
  },
  lotName: {
    color: '#293D36',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
  },
  lotHint: {
    color: '#89938A',
    fontSize: 10,
    marginTop: 2,
  },
  lotCardBottom: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 'auto',
    paddingTop: 12,
  },
  lotCountValue: {
    color: '#557A35',
    fontSize: 13,
    fontWeight: '800',
  },
  busyText: {
    color: '#A86F4C',
  },
  lotCountUnit: {
    color: '#8A948C',
    fontSize: 9,
    marginLeft: 4,
  },
  gateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    padding: 13,
    backgroundColor: '#E7ECE4',
    marginBottom: 17,
  },
  gateIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#D4DEC9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gateIconText: {
    color: '#53664E',
    fontSize: 19,
    fontWeight: '700',
  },
  gateCopy: {
    flex: 1,
    marginLeft: 10,
  },
  gateTitle: {
    color: '#34463A',
    fontSize: 12,
    fontWeight: '800',
  },
  gateSubtitle: {
    color: '#748074',
    fontSize: 10,
    marginTop: 3,
  },
  gateChevron: {
    color: '#71806F',
    fontSize: 24,
    marginLeft: 8,
  },
  actionPanel: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8DF',
    paddingTop: 15,
    marginBottom: 20,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 53,
    borderRadius: 15,
    backgroundColor: '#C6F074',
  },
  searchingButton: {
    backgroundColor: '#DEE7D8',
  },
  buttonPressed: {
    opacity: 0.78,
  },
  primaryButtonText: {
    color: '#1D352F',
    fontSize: 14,
    fontWeight: '800',
  },
  primaryButtonArrow: {
    color: '#1D352F',
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 10,
  },
  actionCaption: {
    color: '#7B877E',
    textAlign: 'center',
    fontSize: 10,
    marginTop: 9,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusCheck: {
    width: 31,
    height: 31,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DDEBCB',
  },
  statusCheckText: {
    color: '#557A35',
    fontSize: 17,
    fontWeight: '800',
  },
  statusCopy: {
    marginLeft: 10,
  },
  statusTitle: {
    color: '#264034',
    fontSize: 13,
    fontWeight: '800',
  },
  statusSubtitle: {
    color: '#78847A',
    fontSize: 10,
    marginTop: 3,
  },
  secondaryButton: {
    minHeight: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E1E9D9',
  },
  secondaryButtonText: {
    color: '#2D4837',
    fontSize: 13,
    fontWeight: '800',
  },
  locationCard: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4E9E0',
    padding: 14,
    marginBottom: 20,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationPin: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#EDF2E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationPinText: {
    color: '#526A4E',
    fontSize: 20,
  },
  locationCopy: {
    flex: 1,
    marginLeft: 10,
  },
  locationTitle: {
    color: '#2E4337',
    fontSize: 12,
    fontWeight: '800',
  },
  locationSubtitle: {
    color: '#818B82',
    fontSize: 10,
    marginTop: 3,
  },
  locationButton: {
    minHeight: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EDF2E8',
    marginTop: 13,
  },
  locationButtonPressed: {
    backgroundColor: '#E2EBDD',
  },
  locationButtonText: {
    color: '#425E40',
    fontSize: 12,
    fontWeight: '800',
  },
  locationMessage: {
    color: '#657460',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 10,
  },
  errorMessage: {
    color: '#A14F42',
  },
  privacyFooter: {
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  privacyTitle: {
    color: '#68766B',
    fontSize: 11,
    fontWeight: '800',
  },
  privacyText: {
    color: '#89938A',
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 6,
  },
});
