import type { ChronoDataset } from '../types';
import { yearToUtcMs } from '../adapters/utils';

const BM_LINKED_DATA_VTT = `WEBVTT

00:00:00.000 --> 00:00:03.080
Linked open data, how does it work? It's

00:00:03.080 --> 00:00:05.280
an amazing technology. Um, it's

00:00:05.280 --> 00:00:07.880
marvelous and the future of um Did you

00:00:07.880 --> 00:00:10.400
learn nothing from the last video? Link

00:00:10.400 --> 00:00:11.320
in description.

00:00:11.320 --> 00:00:13.000
that linked open data is a great

00:00:13.000 --> 00:00:14.880
research tool. But you don't know how it

00:00:14.880 --> 00:00:15.440
works.

00:00:15.440 --> 00:00:17.600
No. First thing to do, let's make some

00:00:17.600 --> 00:00:18.160
data.

00:00:18.160 --> 00:00:20.560
Let's make some data.

00:00:20.560 --> 00:00:22.960
This ancient Greek amphora tells us a

00:00:22.960 --> 00:00:25.480
lot of important things and is therefore

00:00:25.480 --> 00:00:29.000
a great source of calcium? data. Yeah, I

00:00:29.000 --> 00:00:31.280
knew that. Let's start with the basics.

00:00:31.280 --> 00:00:34.040
What, who, where, and when? What?

00:00:34.040 --> 00:00:36.560
It's a red-figure neck amphora. Who?

00:00:36.560 --> 00:00:39.240
It shows us people, gods, and demigods.

00:00:39.240 --> 00:00:39.880
Where?

00:00:39.880 --> 00:00:42.640
Discovered in Mycenae. When? Production

00:00:42.640 --> 00:00:45.960
date, circa 480 to 470 BC.

00:00:45.960 --> 00:00:46.760
Nice.

00:00:46.760 --> 00:00:48.880
We need to learn how to make that lovely

00:00:48.880 --> 00:00:52.880
data usable. Making usable data. When we

00:00:52.880 --> 00:00:55.200
talk about this amphora, we describe it

00:00:55.200 --> 00:00:58.040
in a sentence. The basic structure for

00:00:58.040 --> 00:01:00.600
that sentence needs to be subject,

00:01:00.600 --> 00:01:02.360
predicate, and object.

00:01:02.360 --> 00:01:03.960
Don't make me learn a new word.

00:01:03.960 --> 00:01:06.080
Predicate is just the doing word which

00:01:06.080 --> 00:01:07.600
relates to the object.

00:01:07.600 --> 00:01:10.280
The verb. So, for this lovely item, we

00:01:10.280 --> 00:01:13.560
say the amphora was found in Mycenae.

00:01:13.560 --> 00:01:16.080
Amphora is the subject, found is the

00:01:16.080 --> 00:01:18.880
predicate, and Mycenae is the object of

00:01:18.880 --> 00:01:21.720
the sentence. So, now we know how to

00:01:21.720 --> 00:01:24.640
make usable data, we need to learn how

00:01:24.640 --> 00:01:28.200
to make that data open and how to link

00:01:28.200 --> 00:01:30.640
it. So, we are literally linking open

00:01:30.640 --> 00:01:32.240
data.

00:01:32.240 --> 00:01:35.400
First up, we need a persistent URL. I

00:01:35.400 --> 00:01:36.360
don't know what that is.

00:01:36.360 --> 00:01:38.160
A URL is a web address.

00:01:38.160 --> 00:01:39.480
Yes, I I know that.

00:01:39.480 --> 00:01:42.000
So, a persistent URL is a web address

00:01:42.000 --> 00:01:44.760
that never changes. A bit like you,

00:01:44.760 --> 00:01:45.240
dear.

00:01:45.240 --> 00:01:47.440
She made a joke. So, each part of the

00:01:47.440 --> 00:01:49.880
data we made can have its own persistent

00:01:49.880 --> 00:01:53.680
URL. One for amphora, one for found, and

00:01:53.680 --> 00:01:55.040
one for Mycenae.

00:01:55.040 --> 00:01:57.040
Won't that take ages? It's quick to make

00:01:57.040 --> 00:01:59.560
a persistent URL, don't worry. Be

00:01:59.560 --> 00:02:00.560
persistent.

00:02:00.560 --> 00:02:03.480
She made another joke. Now we have a URL

00:02:03.480 --> 00:02:04.880
and we have the common system of

00:02:04.880 --> 00:02:07.480
structuring our data. So, now we can

00:02:07.480 --> 00:02:10.160
link the data to each other and to other

00:02:10.160 --> 00:02:12.560
resources. This is the clever bit.

00:02:12.560 --> 00:02:15.040
The clever bit. So, a clever chap called

00:02:15.040 --> 00:02:17.360
Tim Berners-Lee, who invented the World

00:02:17.360 --> 00:02:20.080
Wide Web, apparently, set out a sort of

00:02:20.080 --> 00:02:22.680
grading system for linked open data,

00:02:22.680 --> 00:02:25.160
grading it from one star to five stars,

00:02:25.160 --> 00:02:26.720
five being the best.

00:02:26.720 --> 00:02:27.520
One star.

00:02:27.520 --> 00:02:29.680
You put data openly on the web.

00:02:29.680 --> 00:02:30.520
Two star.

00:02:30.520 --> 00:02:32.280
Make it available in a structured

00:02:32.280 --> 00:02:32.880
format.

00:02:32.880 --> 00:02:34.640
Subject, predicate, object.

00:02:34.640 --> 00:02:36.600
Precisely. Three star.

00:02:36.600 --> 00:02:38.920
Publish the data in an open format which

00:02:38.920 --> 00:02:42.360
everyone can use. Open format means that

00:02:42.360 --> 00:02:44.920
when you publish data, you use formats

00:02:44.920 --> 00:02:47.160
owned or created by a community of

00:02:47.160 --> 00:02:49.840
users, not just a company. This will

00:02:49.840 --> 00:02:51.800
have been made by the community and

00:02:51.800 --> 00:02:54.720
given for free so that anyone can access

00:02:54.720 --> 00:02:56.680
and manipulate your data.

00:02:56.680 --> 00:02:57.600
Four star.

00:02:57.600 --> 00:02:59.920
Use standards that are published.

00:02:59.920 --> 00:03:02.080
Similar to three star, this one is

00:03:02.080 --> 00:03:03.920
saying that the instruction manual for

00:03:03.920 --> 00:03:06.360
how to publish data should also be

00:03:06.360 --> 00:03:09.040
openly usable by anyone and cost

00:03:09.040 --> 00:03:09.600
nothing.

00:03:09.600 --> 00:03:10.600
Five star.

00:03:10.600 --> 00:03:13.480
Well, you do all of the above and most

00:03:13.480 --> 00:03:16.000
importantly, you link it to other

00:03:16.000 --> 00:03:17.080
people's data.

00:03:17.080 --> 00:03:20.000
Let's go and link some data. Wha- Why

00:03:20.000 --> 00:03:22.800
are you talking like that? What?

00:03:22.800 --> 00:03:25.440
It's fun.
`;

/**
 * Curated 14-entry historical timeline of the British Museum (1753–2025), grounded in
 * https://en.wikipedia.org/wiki/British_Museum and paired with 3D GLB photogrammetry models,
 * IIIF Presentation 3.0 manifests, and AV streams from the MicroPasts repositories
 * (`MicroPasts/glb-viewer`, `MicroPasts/iiif-viewer`, and `museologi.st`).
 */
export const BRITISH_MUSEUM_TIMELINE_DATASET: ChronoDataset = {
  id: 'british-museum-history-timeline',
  title: 'The British Museum — History & Collections (1753–2025)',
  subtitle: '14 Milestones · Wikipedia Historical Arc · MicroPasts 3D GLB, IIIF, Linked Art & AV',
  format: 'mixed',
  items: [
    {
      id: 'bm-01-founding-act-sloane',
      title: 'British Museum Act & Sir Hans Sloane Founding Bequest',
      displayDate: '1753-06-07',
      start: Date.UTC(1753, 5, 7),
      summary:
        'Established by an Act of Parliament on 7 June 1753 as the world\'s first public national museum. Founded around Anglo-Irish physician Sir Hans Sloane\'s ~71,000-object collection from Chelsea Manor (purchased for £20,000 via a public lottery), united with the Cottonian Library, Harleian Library, and later George II\'s Old Royal Library (1757).',
      location: {
        lng: -0.1683,
        lat: 51.4834,
        zoom: 15.2,
        pitch: 55,
        bearing: -12,
      },
      footprint: [
        [-0.1698, 51.4826],
        [-0.1668, 51.4826],
        [-0.1668, 51.4842],
        [-0.1698, 51.4842],
        [-0.1698, 51.4826],
      ],
      media: {
        type: 'linked-art',
        sourceUrl: 'https://en.wikipedia.org/wiki/British_Museum#Foundation_and_early_years',
        rights: 'CC-BY-SA 4.0 (Wikipedia Historical Summary) / CIDOC-CRM Linked Art',
        requiredStatement: 'Source: Wikipedia — British Museum · Linked Art Founding Provenance',
      },
      raw: {
        __sourceFormat: 'linked-art',
        '@context': 'https://linked.art/ns/v1/linked-art.json',
        id: 'https://micropasts.org/linked-art/set/british-museum-founding-collection-1753',
        type: 'HumanMadeObject',
        _label: 'Sir Hans Sloane Founding Collection (British Museum Act 1753)',
        identified_by: [
          { type: 'Name', content: 'Sir Hans Sloane Founding Collection (~71,000 objects)' },
          { type: 'Identifier', content: '26 Geo. 2 c. 22 (British Museum Act 1753)' },
        ],
        classified_as: [
          { id: 'http://vocab.getty.edu/aat/300025976', type: 'Type', _label: 'Founding National Collection' },
        ],
        referred_to_by: [
          {
            type: 'LinguisticObject',
            content:
              'Bequeathed by Sir Hans Sloane (1660–1753) to King George II for the nation in exchange for £20,000 paid to his heirs, alongside the Cottonian and Harleian manuscripts.',
          },
        ],
        produced_by: {
          type: 'Production',
          _label: 'Assembly of Sir Hans Sloane\'s Cabinet at Chelsea Manor',
          timespan: {
            type: 'TimeSpan',
            begin_of_the_begin: '1687-01-01T00:00:00Z',
            end_of_the_end: '1753-01-11T23:59:59Z',
          },
          carried_out_by: [
            {
              id: 'http://vocab.getty.edu/ulan/500263414',
              type: 'Person',
              _label: 'Sir Hans Sloane (1660–1753)',
            },
          ],
          took_place_at: [
            {
              type: 'Place',
              _label: 'Chelsea Manor, Cheyne Walk, London',
              defined_by: 'POINT(-0.1683 51.4834)',
            },
          ],
        },
        changed_ownership_through: [
          {
            type: 'Acquisition',
            _label: 'British Museum Act 1753 — Parliamentary Lottery Purchase (£20,000)',
            classified_as: [{ type: 'Type', _label: 'Bequest / Statutory Purchase' }],
            timespan: {
              type: 'TimeSpan',
              begin_of_the_begin: '1753-06-07T00:00:00Z',
              end_of_the_end: '1753-06-07T23:59:59Z',
            },
            transferred_title_from: [{ type: 'Person', _label: 'Estate of Sir Hans Sloane' }],
            transferred_title_to: [{ type: 'Group', _label: 'Trustees of the British Museum' }],
          },
          {
            type: 'Acquisition',
            _label: 'Union with Cottonian Library, Harleian Library & Old Royal Library',
            classified_as: [{ type: 'Type', _label: 'Royal Gift & Incorporation' }],
            timespan: {
              type: 'TimeSpan',
              begin_of_the_begin: '1757-08-06T00:00:00Z',
              end_of_the_end: '1759-01-15T23:59:59Z',
            },
            transferred_title_from: [{ type: 'Person', _label: 'King George II / Parliament' }],
            transferred_title_to: [{ type: 'Group', _label: 'The British Museum, Montagu House' }],
          },
        ],
        current_owner: [{ type: 'Group', _label: 'The British Museum' }],
        current_location: {
          type: 'Place',
          _label: 'Great Russell Street, Bloomsbury, London',
          defined_by: 'POINT(-0.1269 51.5194)',
        },
      },
    },
    {
      id: 'bm-02-montagu-house-opening',
      title: 'Public Opening at Montagu House, Bloomsbury',
      displayDate: '1759-01-15',
      start: Date.UTC(1759, 0, 15),
      summary:
        'After purchasing the 17th-century aristocratic mansion Montagu House in Bloomsbury for £20,000, the British Museum opened its doors free of charge on 15 January 1759 to "all studious and curious persons" via ticketed guided groups averaging ~5,000 visitors a year.',
      location: {
        lng: -0.1269,
        lat: 51.5194,
        zoom: 16.0,
        pitch: 55,
        bearing: -10,
      },
      footprint: [
        [-0.1282, 51.5186],
        [-0.1257, 51.5186],
        [-0.1257, 51.5202],
        [-0.1282, 51.5202],
        [-0.1282, 51.5186],
      ],
      media: {
        type: 'map',
        sourceUrl: 'https://en.wikipedia.org/wiki/Montagu_House,_Bloomsbury',
        rights: 'CC-BY-SA 4.0 (Wikipedia Historical Record)',
        requiredStatement: 'Source: Wikipedia — British Museum (Montagu House, 1759)',
      },
      raw: {
        __sourceFormat: 'csv',
        milestone: 'Public Opening of the British Museum',
        building: 'Montagu House (17th-century mansion)',
        address: 'Great Russell Street, Bloomsbury, London',
        admission_policy: 'Free entry to "all studious and curious persons"',
        initial_departments: 'Printed Books, Manuscripts, Natural & Artificial Productions',
        reference: 'https://en.wikipedia.org/wiki/British_Museum',
      },
    },
    {
      id: 'bm-03-rosetta-stone-iiif',
      title: 'Arrival of the Rosetta Stone (EA24) — MicroPasts IIIF',
      displayDate: '1802',
      start: yearToUtcMs(1802),
      summary:
        'Following the 1801 Capitulation of Alexandria, the 196 BCE granodiorite Decree of Memphis—discovered at Fort Julien near Rashid (Rosetta) in 1799 with Hieroglyphic, Demotic, and Ancient Greek scripts—was presented to the British Museum by King George III in 1802, transforming Egyptian studies and enabling the 1822 decipherment of hieroglyphs.',
      location: {
        lng: 30.4164,
        lat: 31.4044,
        zoom: 13.8,
        pitch: 55,
        bearing: -20,
      },
      footprint: [
        [30.4110, 31.4010],
        [30.4218, 31.4010],
        [30.4218, 31.4078],
        [30.4110, 31.4078],
        [30.4110, 31.4010],
      ],
      media: {
        type: 'iiif',
        sourceUrl: 'https://micropasts.github.io/iiif-viewer/examples/rosetta-stone-manifest.json',
        rights: 'CC-BY-NC-SA 4.0 British Museum / MicroPasts',
        requiredStatement: 'The British Museum (EA24) · MicroPasts IIIF Presentation 3.0 Manifest',
      },
      raw: {
        __sourceFormat: 'iiif',
        manifestLabel: 'The Rosetta Stone (EA24)',
        museumNumber: 'EA24',
        acquisitionYear: 1802,
        findspot: 'Fort Julien, Rashid (Rosetta), Egypt (1799)',
        scripts: 'Hieroglyphic (14 lines), Demotic (32 lines), Ancient Greek (54 lines)',
        reference: 'https://en.wikipedia.org/wiki/British_Museum',
      },
    },
    {
      id: 'bm-04-colossal-scarab-glb',
      title: 'Colossal Diorite Scarab (EA74) & Egyptian Sculpture Wing (MicroPasts 3D)',
      displayDate: '1802 – 1808',
      start: yearToUtcMs(1802),
      end: yearToUtcMs(1808),
      summary:
        'The arrival of heavy Egyptian antiquities and the Towneley Marbles (1805) overwhelmed Montagu House, prompting the museum\'s first major expansion (the Townley Gallery, 1808). Shown here is the monumental Ptolemaic diorite scarab of Khepri (EA74) digitized in 3D by MicroPasts.',
      location: {
        lng: -0.1274,
        lat: 51.5196,
        zoom: 16.2,
        pitch: 55,
        bearing: 15,
      },
      media: {
        type: '3d',
        sourceUrl: 'https://raw.githubusercontent.com/MicroPasts/glb-viewer/main/demo/public/models/scarab.glb',
        rights: 'CC-BY 4.0 MicroPasts / British Museum',
        requiredStatement: 'The British Museum (EA74) · MicroPasts 3D Photogrammetry',
        mimeType: 'model/gltf-binary',
      },
      raw: {
        __sourceFormat: 'json',
        artifactId: 'EA74',
        knownMaxDimensionMm: 1535,
        paradata: {
          recordId: 'EA74',
          title: 'Colossal Diorite Scarab (Khepri)',
          objectMetadata: [
            { label: 'Museum', value: 'The British Museum (Room 4, Egyptian Sculpture)' },
            { label: 'Museum number', value: 'EA74' },
            { label: 'Material', value: 'Diorite' },
            { label: 'Production date', value: 'Ptolemaic / Late Period (c. 4th–3rd century BCE)' },
          ],
          labNotes: 'Calibrated 1,535 mm 3D photogrammetry mesh from MicroPasts/glb-viewer.',
        },
      },
    },
    {
      id: 'bm-05-caryatid-elgin-glb',
      title: 'Parthenon Sculptures & Erechtheion Caryatid Acquisition (MicroPasts 3D)',
      displayDate: '1816',
      start: yearToUtcMs(1816),
      summary:
        'In 1816 Parliament voted £35,000 to acquire the Parthenon Sculptures and Erechtheion architectural marbles removed from the Athenian Acropolis by Thomas Bruce, 7th Earl of Elgin—including this Pentelic marble Caryatid (1816,0610.128), rendered here from the MicroPasts 3D repository.',
      location: {
        lng: 23.7265,
        lat: 37.9720,
        zoom: 16.2,
        pitch: 55,
        bearing: 18,
      },
      footprint: [
        [23.7260, 37.9717],
        [23.7270, 37.9717],
        [23.7270, 37.9723],
        [23.7260, 37.9723],
        [23.7260, 37.9717],
      ],
      media: {
        type: '3d',
        sourceUrl: 'https://raw.githubusercontent.com/MicroPasts/glb-viewer/main/demo/public/models/caryatid.glb',
        rights: 'CC-BY 4.0 MicroPasts 3D Photogrammetry',
        requiredStatement: 'MicroPasts 3D Scan · Erechtheion Caryatid (BM 1816,0610.128)',
        mimeType: 'model/gltf-binary',
      },
      raw: {
        __sourceFormat: 'json',
        artifactId: 'BM-1816-0610-128',
        knownMaxDimensionMm: 2280,
        paradata: {
          title: 'Caryatid of the Erechtheion',
          recordId: '1816,0610.128',
          objectMetadata: [
            { label: 'Origin', value: 'South Porch of the Erechtheion, Acropolis of Athens' },
            { label: 'Acquisition', value: 'Parliamentary Purchase from 7th Earl of Elgin (1816)' },
            { label: 'Material', value: 'Pentelic Marble' },
            { label: 'Height', value: '2,280 mm' },
          ],
          labNotes: 'Photogrammetric 3D model from MicroPasts/glb-viewer.',
        },
      },
    },
    {
      id: 'bm-06-caryatid-iiif',
      title: 'Caryatid (1816,0610.128) at Bloomsbury — MicroPasts IIIF',
      displayDate: '1816 – 1817',
      start: Date.UTC(1816, 6, 1),
      end: Date.UTC(1817, 11, 31),
      summary:
        'Companion IIIF Presentation 3.0 photographic manifest of the Erechtheion Caryatid installed in the British Museum\'s Greek & Roman galleries, pairing deep-zoom photographic inspection with the companion MicroPasts 3D mesh.',
      location: {
        lng: -0.1277,
        lat: 51.5198,
        zoom: 16.2,
        pitch: 55,
        bearing: -14,
      },
      media: {
        type: 'iiif',
        sourceUrl: 'https://micropasts.github.io/iiif-viewer/examples/caryatid-manifest.json',
        rights: 'CC-BY-NC-SA 4.0 British Museum / MicroPasts',
        requiredStatement: 'MicroPasts IIIF Viewer Example — Caryatid (1816,0610.128)',
      },
      raw: {
        __sourceFormat: 'iiif',
        manifestLabel: 'Caryatid (1816,0610.128)',
        gallery: 'Room 19 — Greece: Athens (The British Museum)',
        repository: 'The British Museum / MicroPasts IIIF',
      },
    },
    {
      id: 'bm-07-smirke-quadrangle',
      title: 'King\'s Library & Sir Robert Smirke\'s Greek Revival Quadrangle',
      displayDate: '1823 – 1852',
      start: yearToUtcMs(1823),
      end: yearToUtcMs(1852),
      summary:
        'Following King George IV\'s 1823 transfer of George III\'s 65,000-volume King\'s Library, Sir Robert Smirke designed the monumental Greek Revival quadrangle replacing Montagu House. The East Wing (King\'s Library, now Room 1 Enlightenment Gallery) opened first, followed by the North, West, and iconic Ionic South Portico completed in 1852.',
      location: {
        lng: -0.1268,
        lat: 51.5189,
        zoom: 16.2,
        pitch: 55,
        bearing: 0,
      },
      footprint: [
        [-0.1284, 51.5185],
        [-0.1255, 51.5185],
        [-0.1255, 51.5203],
        [-0.1284, 51.5203],
        [-0.1284, 51.5185],
      ],
      media: {
        type: 'linked-art',
        sourceUrl: 'https://en.wikipedia.org/wiki/British_Museum#Largest_building_site_in_Europe_(1825–1850)',
        rights: 'CC-BY-SA 4.0 (Wikipedia Historical Summary) / CIDOC-CRM Linked Art',
        requiredStatement: 'Source: Wikipedia — British Museum · Smirke Quadrangle Architecture',
      },
      raw: {
        __sourceFormat: 'linked-art',
        '@context': 'https://linked.art/ns/v1/linked-art.json',
        id: 'https://micropasts.org/linked-art/building/british-museum-smirke-quadrangle',
        type: 'HumanMadeObject',
        _label: 'Sir Robert Smirke Greek Revival Quadrangle & King\'s Library',
        identified_by: [
          { type: 'Name', content: 'British Museum Smirke Quadrangle (Grade I Listed)' },
        ],
        classified_as: [
          { id: 'http://vocab.getty.edu/aat/300005768', type: 'Type', _label: 'Greek Revival Museum Building' },
        ],
        made_of: [
          { id: 'http://vocab.getty.edu/aat/300011286', type: 'Material', _label: 'Portland Stone & Cast Iron' },
        ],
        produced_by: {
          type: 'Production',
          _label: 'Construction of East, North, West & South Portico Wings',
          timespan: {
            type: 'TimeSpan',
            begin_of_the_begin: '1823-01-01T00:00:00Z',
            end_of_the_end: '1852-12-31T23:59:59Z',
          },
          carried_out_by: [
            {
              id: 'http://vocab.getty.edu/ulan/500015984',
              type: 'Person',
              _label: 'Sir Robert Smirke (1780–1867)',
            },
            {
              type: 'Person',
              _label: 'Sir Richard Westmacott (South Pediment Sculpture)',
            },
          ],
          took_place_at: [
            {
              type: 'Place',
              _label: 'Great Russell Street, Bloomsbury, London',
              defined_by: 'POINT(-0.1268 51.5189)',
            },
          ],
        },
        changed_ownership_through: [
          {
            type: 'Acquisition',
            _label: 'King\'s Library Transfer (George III Collection, 65,000 volumes)',
            classified_as: [{ type: 'Type', _label: 'Royal Gift' }],
            timespan: { begin_of_the_begin: '1823-01-15T00:00:00Z' },
            transferred_title_from: [{ type: 'Person', _label: 'King George IV' }],
            transferred_title_to: [{ type: 'Group', _label: 'The British Museum (Room 1 East Wing)' }],
          },
          {
            type: 'Acquisition',
            _label: 'Restored as Enlightenment Gallery (Room 1) for 250th Anniversary, 2003',
            classified_as: [{ type: 'Type', _label: 'Gallery Restoration' }],
            timespan: { begin_of_the_begin: '2003-12-01T00:00:00Z' },
            transferred_title_from: [{ type: 'Group', _label: 'British Library (prior occupant)' }],
            transferred_title_to: [{ type: 'Group', _label: 'The British Museum' }],
          },
        ],
        current_owner: [{ type: 'Group', _label: 'The British Museum' }],
      },
    },
    {
      id: 'bm-08-round-reading-room',
      title: 'Opening of the Round Reading Room (Sydney Smirke & Antonio Panizzi)',
      displayDate: '1857-05-02',
      start: Date.UTC(1857, 4, 2),
      summary:
        'Conceived by Principal Librarian Antonio Panizzi and designed by Sydney Smirke in the central courtyard, the cast-iron and papier-mâché domed Round Reading Room (42.6 m diameter) opened in May 1857. Over the next 140 years it served readers including Karl Marx, Virginia Woolf, Oscar Wilde, Mahatma Gandhi, and George Bernard Shaw.',
      location: {
        lng: -0.12695,
        lat: 51.51955,
        zoom: 16.8,
        pitch: 55,
        bearing: 20,
      },
      media: {
        type: 'map',
        sourceUrl: 'https://en.wikipedia.org/wiki/British_Museum_Reading_Room',
        rights: 'CC-BY-SA 4.0 (Wikipedia Historical Record)',
        requiredStatement: 'Source: Wikipedia — British Museum Reading Room (1857)',
      },
      raw: {
        __sourceFormat: 'csv',
        architect: 'Sydney Smirke (proposed by Sir Antonio Panizzi)',
        dome_diameter_m: '42.6',
        opened: 'May 1857',
        notable_readers: 'Karl Marx, Virginia Woolf, Oscar Wilde, Mahatma Gandhi, Bram Stoker',
        reference: 'https://en.wikipedia.org/wiki/British_Museum',
      },
    },
    {
      id: 'bm-09-natural-history-separation',
      title: 'Natural History Collections Move to South Kensington',
      displayDate: '1881-04-18',
      start: Date.UTC(1881, 3, 18),
      summary:
        'Acute space shortages led Superintendent Richard Owen and the Trustees to relocate the museum\'s natural history departments—stemming from Hans Sloane\'s founding specimens—to Alfred Waterhouse\'s Romanesque terracotta building on Cromwell Road, opening on 18 April 1881 as the British Museum (Natural History), legally independent from 1963.',
      location: {
        lng: -0.1764,
        lat: 51.4967,
        zoom: 15.6,
        pitch: 55,
        bearing: -15,
      },
      footprint: [
        [-0.1782, 51.4958],
        [-0.1746, 51.4958],
        [-0.1746, 51.4976],
        [-0.1782, 51.4976],
        [-0.1782, 51.4958],
      ],
      media: {
        type: 'map',
        sourceUrl: 'https://en.wikipedia.org/wiki/Natural_History_Museum,_London',
        rights: 'CC-BY-SA 4.0 (Wikipedia Historical Record)',
        requiredStatement: 'Source: Wikipedia — British Museum (Natural History Separation, 1881)',
      },
      raw: {
        __sourceFormat: 'csv',
        milestone: 'Separation of Natural History Departments',
        architect: 'Alfred Waterhouse',
        site: 'Cromwell Road, South Kensington, London',
        formal_independence: 'British Museum Act 1963',
        reference: 'https://en.wikipedia.org/wiki/British_Museum',
      },
    },
    {
      id: 'bm-10-aa-rurutu-edward-vii-glb',
      title: 'Statue of A\'a (Oc1911,0719.1) & King Edward VII Galleries (MicroPasts 3D)',
      displayDate: '1911 – 1914',
      start: yearToUtcMs(1911),
      end: Date.UTC(1914, 4, 7),
      summary:
        'In 1911 the British Museum acquired the celebrated carved wooden figure of A\'a from Rurutu (Austral Islands, French Polynesia; presented to the London Missionary Society in 1821) for its expanding Ethnography holdings, shortly before King George V opened Sir John Burnet\'s North Wing—the King Edward VII Galleries—in May 1914. Animated 3D model scanned by Thomas Flynn at the British Museum.',
      location: {
        lng: -0.1269,
        lat: 51.5205,
        zoom: 16.2,
        pitch: 55,
        bearing: -18,
      },
      media: {
        type: '3d',
        sourceUrl: 'https://raw.githubusercontent.com/MicroPasts/glb-viewer/main/demo/public/models/aa.glb',
        rights: 'CC-BY-NC-SA 4.0 Thomas Flynn / MicroPasts / British Museum',
        requiredStatement: 'The British Museum (Oc1911,0719.1) · MicroPasts Animated 3D Scan',
        mimeType: 'model/gltf-binary',
      },
      raw: {
        __sourceFormat: 'json',
        artifactId: 'Oc1911,0719.1',
        knownMaxDimensionMm: 1170,
        paradata: {
          title: 'Statue of A\'a from Rurutu (Animated 3D)',
          recordId: 'Oc1911,0719.1',
          objectMetadata: [
            { label: 'Museum', value: 'The British Museum (Living & Dying / North Wing)' },
            { label: 'Origin', value: 'Rurutu, Austral Islands, French Polynesia' },
            { label: 'BM Acquisition', value: 'Purchased from London Missionary Society, 1911' },
            { label: 'Height', value: '1,170 mm' },
            { label: '3D Capture', value: 'Scanned by Thomas Flynn at the British Museum (keyframe animated)' },
          ],
          labNotes: 'Animated glTF 2.0 model hosted in MicroPasts/glb-viewer.',
        },
      },
    },
    {
      id: 'bm-11-sutton-hoo-wwii-evacuation',
      title: 'Sutton Hoo Gift & WWII Evacuation to Aldwych Tube Station',
      displayDate: '1939 – 1945',
      start: Date.UTC(1939, 7, 24),
      end: Date.UTC(1945, 7, 15),
      summary:
        'In August 1939 landowner Edith Pretty gifted the newly excavated Anglo-Saxon ship burial treasures from Sutton Hoo (Suffolk) to the nation. Days later, with World War II imminent, the museum evacuated its most treasured collections—including the Parthenon Marbles and Sutton Hoo finds—to disused Aldwych Tube Station tunnels and country quarries; Blitz incendiary bombs struck the museum in 1940–1941.',
      location: {
        lng: -0.1157,
        lat: 51.5123,
        zoom: 15.6,
        pitch: 55,
        bearing: 22,
      },
      media: {
        type: 'linked-art',
        sourceUrl: 'https://en.wikipedia.org/wiki/British_Museum#20th_century',
        rights: 'CC-BY-SA 4.0 (Wikipedia Historical Summary) / CIDOC-CRM Linked Art',
        requiredStatement: 'Source: Wikipedia — British Museum · Sutton Hoo & WWII Custody Record',
      },
      raw: {
        __sourceFormat: 'linked-art',
        '@context': 'https://linked.art/ns/v1/linked-art.json',
        id: 'https://micropasts.org/linked-art/object/sutton-hoo-ship-burial-1939',
        type: 'HumanMadeObject',
        _label: 'Sutton Hoo Royal Ship Burial Assemblage (1939,1010)',
        identified_by: [
          { type: 'Name', content: 'Sutton Hoo Mound 1 Ship Burial Treasures' },
          { type: 'Identifier', content: 'BM 1939,1010.1–205' },
        ],
        classified_as: [
          { id: 'http://vocab.getty.edu/aat/300198841', type: 'Type', _label: 'Anglo-Saxon Funerary Assemblage' },
        ],
        made_of: [
          { id: 'http://vocab.getty.edu/aat/300011021', type: 'Material', _label: 'Gold, Garnet Cloisonné, Iron & Silver' },
        ],
        produced_by: {
          type: 'Production',
          _label: 'East Anglian Royal Ship Burial Deposition',
          timespan: {
            type: 'TimeSpan',
            begin_of_the_begin: '0610-01-01T00:00:00Z',
            end_of_the_end: '0635-12-31T23:59:59Z',
          },
          took_place_at: [
            {
              type: 'Place',
              _label: 'Sutton Hoo, Woodbridge, Suffolk',
              defined_by: 'POINT(1.3408 52.0910)',
            },
          ],
        },
        changed_ownership_through: [
          {
            type: 'Acquisition',
            _label: 'Excavation by Basil Brown & Gift of Edith Pretty to the British Museum, 1939',
            classified_as: [{ type: 'Type', _label: 'Gift' }],
            timespan: {
              type: 'TimeSpan',
              begin_of_the_begin: '1939-08-24T00:00:00Z',
              end_of_the_end: '1939-10-10T23:59:59Z',
            },
            transferred_title_from: [{ type: 'Person', _label: 'Edith Pretty (1883–1942)' }],
            transferred_title_to: [{ type: 'Group', _label: 'The British Museum' }],
          },
          {
            type: 'Acquisition',
            _label: 'Wartime Evacuation to Aldwych Tube Station & Country Repositories (WWII)',
            classified_as: [{ type: 'Type', _label: 'Safeguarding Transfer' }],
            timespan: {
              type: 'TimeSpan',
              begin_of_the_begin: '1939-09-01T00:00:00Z',
              end_of_the_end: '1945-08-15T23:59:59Z',
            },
            transferred_title_from: [{ type: 'Group', _label: 'The British Museum (Bloomsbury)' }],
            transferred_title_to: [{ type: 'Group', _label: 'Aldwych Tube Station & Wartime Refuges' }],
          },
          {
            type: 'Acquisition',
            _label: 'Return to Bloomsbury Galleries (Room 41 Early Medieval Europe)',
            classified_as: [{ type: 'Type', _label: 'Permanent Display Return' }],
            timespan: { begin_of_the_begin: '1946-04-24T00:00:00Z' },
            transferred_title_from: [{ type: 'Group', _label: 'Aldwych Tube Station & Wartime Refuges' }],
            transferred_title_to: [{ type: 'Group', _label: 'The British Museum (Room 41)' }],
          },
        ],
        current_owner: [{ type: 'Group', _label: 'The British Museum' }],
      },
    },
    {
      id: 'bm-12-british-library-separation',
      title: 'British Library Act & Relocation to St Pancras',
      displayDate: '1973 – 1997',
      start: Date.UTC(1973, 6, 1),
      end: Date.UTC(1997, 10, 24),
      summary:
        'The British Library Act 1972 took effect on 1 July 1973, separating the museum\'s historic library departments into the independent British Library. Library reading rooms continued operating at Bloomsbury until relocating to Colin St John Wilson\'s new St Pancras headquarters in 1997, vacating the central courtyard bookstacks.',
      location: {
        lng: -0.1277,
        lat: 51.5299,
        zoom: 15.6,
        pitch: 55,
        bearing: -10,
      },
      footprint: [
        [-0.1292, 51.5289],
        [-0.1262, 51.5289],
        [-0.1262, 51.5310],
        [-0.1292, 51.5310],
        [-0.1292, 51.5289],
      ],
      media: {
        type: 'map',
        sourceUrl: 'https://en.wikipedia.org/wiki/British_Library',
        rights: 'CC-BY-SA 4.0 (Wikipedia Historical Record)',
        requiredStatement: 'Source: Wikipedia — British Museum (British Library Separation, 1973–1997)',
      },
      raw: {
        __sourceFormat: 'csv',
        statute: 'British Library Act 1972 (effective 1 July 1973)',
        relocation_completed: 'November 1997',
        new_site: '96 Euston Road, St Pancras, London',
        architect: 'Sir Colin St John Wilson',
        reference: 'https://en.wikipedia.org/wiki/British_Museum',
      },
    },
    {
      id: 'bm-13-great-court-wcec-iiif',
      title: 'Queen Elizabeth II Great Court (2000) & WCEC (2014) — MicroPasts London IIIF',
      displayDate: '2000 – 2014',
      start: Date.UTC(2000, 11, 7),
      end: Date.UTC(2014, 2, 27),
      summary:
        'Following the British Library\'s move, Foster + Partners enclosed the two-acre central courtyard under a 3,312-pane steel-and-glass canopy to open the Queen Elizabeth II Great Court in December 2000—Europe\'s largest covered public square. In 2014 Rogers Stirk Harbour + Partners completed the £135M World Conservation and Exhibitions Centre (WCEC) on the northwest corner. Explorable via MicroPasts\' georeferenced Bloomsbury IIIF overlay.',
      location: {
        lng: -0.1270,
        lat: 51.5196,
        zoom: 16.0,
        pitch: 55,
        bearing: -8,
      },
      footprint: [
        [-0.1286, 51.5184],
        [-0.1253, 51.5184],
        [-0.1253, 51.5208],
        [-0.1286, 51.5208],
        [-0.1286, 51.5184],
      ],
      media: {
        type: 'iiif',
        sourceUrl: 'https://micropasts.github.io/iiif-viewer/examples/georeferenced-london-manifest.json',
        rights: 'MicroPasts / Esri World Imagery Georeferenced IIIF Demo',
        requiredStatement: 'MicroPasts IIIF Viewer — Georeferenced Central London & Bloomsbury Overlay',
      },
      raw: {
        __sourceFormat: 'iiif',
        manifestLabel: 'London aerial imagery: georeferenced overlay example',
        greatCourtOpened: '7 December 2000 (Foster + Partners · 3,312 unique glass panels)',
        wcecOpened: 'March 2014 (Rogers Stirk Harbour + Partners · £135M conservation & exhibition wing)',
        reference: 'https://en.wikipedia.org/wiki/British_Museum',
      },
    },
    {
      id: 'bm-14-digital-lod-masterplan-av',
      title: 'Linked Open Data, MicroPasts & the Western Range Masterplan (AV + WebVTT)',
      displayDate: '2014 – 2025',
      start: Date.UTC(2014, 3, 1),
      end: Date.UTC(2025, 2, 1),
      summary:
        'In the 21st century the British Museum expanded open digital access—publishing millions of collection records, pioneering CIDOC-CRM Linked Open Data, and partnering with UCL on MicroPasts crowdsourcing and 3D photogrammetry. Following the 2023 collections security review, the museum advanced its long-term Masterplan, selecting Lina Ghotmeh Architecture in 2025 to reimagine the Western Range. Paired with Daniel Pett\'s museum Linked Open Data video & WebVTT transcript.',
      location: {
        lng: -0.1317,
        lat: 51.5246,
        zoom: 15.0,
        pitch: 55,
        bearing: 10,
      },
      media: {
        type: 'av',
        sourceUrl: 'https://museologi.st/video/linked.mp4',
        targetId: '#t=0,10',
        mimeType: 'video/mp4',
        vttContent: BM_LINKED_DATA_VTT,
        rights: 'CC-BY 4.0 Daniel Pett / MicroPasts Digital Heritage',
        requiredStatement: 'MicroPasts & Museum Linked Open Data Video (museologi.st) + Synchronized WebVTT',
      },
      raw: {
        __sourceFormat: 'json',
        initiatives: 'British Museum Collection Online, ResearchSpace CIDOC-CRM, MicroPasts (BM + UCL), Western Range Masterplan (2025)',
        codec: 'MP4 + Synchronized WebVTT Transcript',
        reference: 'https://en.wikipedia.org/wiki/British_Museum',
      },
    },
  ],
};
