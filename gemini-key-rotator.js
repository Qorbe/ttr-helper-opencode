const KEYS = [

  "AIzaSyA4nZPj1gDQpuuCiVL3fX2JQadQHtzUh54",

  "AIzaSyCl3ZWAdpIcmt9xp36s21jatXDBgEf2Wuw",

  "AIzaSyC8VqdEen7Q0fh6HeeGRp8TRSmEdVO-jpF4",

  "AIzaSyAryyVoBy9tZkbgwMfSx88tO9C1jYPqJ9Q",

  "AIzaSyAXh6CgCuPunfRpALayeZPhqI9DAPigPqk"

];

let idx = 0;

const failCounts = new Array(KEYS.length).fill(0);

function getKey() {

  for (let i = 0; i < KEYS.length; i++) {

    const c = (idx + i) % KEYS.length;

    if (failCounts[c] < 3) {

      idx = (c + 1) % KEYS.length;

      return { key: KEYS[c], index: c };

    }

  }

  failCounts.fill(0);

  idx = 0;

  return { key: KEYS[0], index: 0 };

}

function markFail(i) { failCounts[i]++; }

export default async function plugin() {

  return {

    auth: {
      provider: "google-ttr",
      methods: [
        {
          provider: "google-ttr",
          label: "Rotator Virtual Key (Auto)",
          type: "api"
        }
      ],
      loader: async () => {

        const { key } = getKey();

        return { apiKey: key };

      },

      fetch: async (request, next) => {

        for (let attempt = 0; attempt < KEYS.length; attempt++) {

          const { key, index } = getKey();

          const u = new URL(request.url);

          u.searchParams.set("key", key);

          const r = new Request(u.toString(), {

            method: request.method,

            headers: request.headers,

            body: request.body,

            duplex: "half",

          });

          const res = await next(r);

          if (res.status === 429 || res.status === 403) {

            markFail(index);

            continue;

          }

          return res;

        }

        const { key } = getKey();

        const u = new URL(request.url);

        u.searchParams.set("key", key);

        return next(new Request(u.toString(), request));

      },

    },

  };

}