# Smart_Park

Smart Parking Lot Application for finding available parking spots quickly.

## Facility parking pilot

This Expo app is an interactive, single-device prototype for the labeled parking areas in the supplied site overview: Lots A-I and K, with a main gate/exit. The drawing identifies areas but does not provide a reliable stall count or precise boundaries.

## Run the prototype

```sh
npm install
npx expo start
```

Open the project in Expo Go on a phone to try the interface. Use the lot cards to simulate parking, or toggle the searching status. The location button requests foreground location permission only after a tap.

## Pilot configuration

Edit `pilot.config.ts` to replace the clearly marked sample availability and searching counts with approved pilot data. Do not treat the current sample values as counts derived from the site plan.

## Prototype limitations

- The displayed availability and searching counts are illustrative sample values.
- Actions are held in local app state; nothing is shared with other phones.
- Location is requested and checked once in the foreground. The prototype does not track in the background or determine whether the user is on site.
- Gate QR check-in, reliable vehicle entry/exit detection, server synchronization, lot boundaries, and measured capacities still need to be configured and tested before a multi-user pilot.
- No account is created, and the prototype does not save or transmit a location history.
