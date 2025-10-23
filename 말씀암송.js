// 캐시 이름 설정 (앱 업데이트 시 v1 -> v2 등으로 변경)
const CACHE_NAME = 'bible-memorizer-cache-v1';

// 캐싱할 파일 목록 (HTML, 아이콘 등)
const urlsToCache = [
  './암송_성경.html',
  './manifest_bible.json', // 매니페스트 파일도 캐싱
  './icon_bible_192.png', // 아이콘 파일 이름 확인!
  './icon_bible_512.png'  // 아이콘 파일 이름 확인!
  // 만약 CSS 파일 등을 따로 만들었다면 여기에 추가
];

// 서비스 워커 설치: 필수 파일 캐싱
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW_Bible] Cache opened');
        return cache.addAll(urlsToCache);
      })
      .catch(error => {
        console.error('[SW_Bible] Failed to cache urls:', error);
      })
  );
  self.skipWaiting(); // 즉시 활성화되도록
});

// 요청 처리: 캐시 우선 전략
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // 캐시에 응답이 있으면 캐시된 응답 반환
        if (response) {
          return response;
        }
        // 캐시에 없으면 네트워크에서 가져옴
        return fetch(event.request).catch(error => {
          // 네트워크 오류 시 (오프라인 상태 등) 기본적인 대체 응답 제공 가능
          console.error('[SW_Bible] Fetch failed:', error);
          // 예를 들어 오프라인 페이지를 보여줄 수 있음
          // return caches.match('./offline.html');
        });
      })
  );
});

// 서비스 워커 활성화: 이전 버전 캐시 정리
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME]; // 현재 사용할 캐시 이름만 허용 목록에 추가
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          // 허용 목록에 없는 이전 캐시는 삭제
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('[SW_Bible] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim()) // 즉시 제어권 획득
  );
});