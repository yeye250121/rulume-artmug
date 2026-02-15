/* =========================================================================
   JS: main.js (select 기준 최종 정리 버전)
   ========================================================================= */

//////////////////////
// 1. 요소 참조
//////////////////////

const workTypeSelect = document.getElementById('workType'); // 작업 종류 select
const optionSections = document.querySelectorAll('.option-section');

const optionCheckboxes = Array.from(
  document.querySelectorAll('.option-item input[type="checkbox"]')
);

const quantityOptions = Array.from(
  document.querySelectorAll('.quantity-option')
);

const priceEl = document.querySelector('.estimate-price');
const estimateTextEl = document.getElementById('estimateText');

const nicknameInput = document.getElementById('nickname');
const platformInput = document.getElementById('platform');
const expressionInput = document.getElementById('expression');
const characterDescInput = document.getElementById('characterDesc');
const extraDescInput = document.getElementById('extraDesc');

const copyrightSelect = document.getElementById('copyrightSelect');
const privateOption = document.getElementById('privateOption');

const resetFormBtn = document.getElementById('resetForm');

//////////////////////
// 2. 옵션 섹션 활성 / 비활성
//////////////////////

function resetOptionSection(section) {
  // 체크박스 초기화
  section.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.checked = false;
  });

  // 수량 옵션 초기화
  section.querySelectorAll('.quantity-option').forEach(opt => {
    const valueEl = opt.querySelector('.qty-value');
    if (valueEl) valueEl.textContent = '0';

    const minus = opt.querySelector('.qty-btn.minus');
    const plus = opt.querySelector('.qty-btn.plus');
    if (minus) minus.disabled = true;
    if (plus) plus.disabled = false;
  });
}

function updateOptionSections() {
  const selectedType = workTypeSelect.value;

  optionSections.forEach(section => {
    if (section.dataset.optionType === selectedType) {
      section.classList.remove('disabled');
    } else {
      section.classList.add('disabled');
      resetOptionSection(section);
    }
  });

  updateEstimate();
}

//////////////////////
// 3. 수량 버튼 로직
//////////////////////

quantityOptions.forEach(option => {
  const minusBtn = option.querySelector('.qty-btn.minus');
  const plusBtn = option.querySelector('.qty-btn.plus');
  const valueEl = option.querySelector('.qty-value');
  const max = Number(option.dataset.max) || 3;

  function setCount(n) {
    n = Math.max(0, Math.min(max, n));
    valueEl.textContent = String(n);
    minusBtn.disabled = n <= 0;
    plusBtn.disabled = n >= max;
  }

  setCount(0);

  minusBtn.addEventListener('click', () => {
    setCount(Number(valueEl.textContent) - 1);
    updateEstimate();
  });

  plusBtn.addEventListener('click', () => {
    setCount(Number(valueEl.textContent) + 1);
    updateEstimate();
  });
});

//////////////////////
// 4. 견적 계산
//////////////////////

function updateEstimate() {
  let total = 0;
  const selectedOptions = [];
  const extraOptions = [];

  // 작업 종류 가격
  const selectedOption =
    workTypeSelect.options[workTypeSelect.selectedIndex];
  total += Number(selectedOption?.dataset.price) || 0;

  // 체크박스 옵션 (활성 섹션만)
  optionCheckboxes.forEach(cb => {
    if (cb.id === 'privateOption') return;

    const section = cb.closest('.option-section');
    if (section?.classList.contains('disabled')) return;

    if (cb.checked) {
      total += Number(cb.dataset.price) || 0;
      selectedOptions.push(cb.dataset.name);
    }
  });

  // 수량 옵션 (활성 섹션만)
  quantityOptions.forEach(option => {
    const section = option.closest('.option-section');
    if (section?.classList.contains('disabled')) return;

    const count =
      Number(option.querySelector('.qty-value')?.textContent) || 0;

    if (count > 0) {
      total += (Number(option.dataset.price) || 0) * count;
      selectedOptions.push(`${option.dataset.name} x${count}`);
    }
  });

  // 기타 옵션
  const copyrightPrice =
    Number(copyrightSelect?.value) || 0;

  if (copyrightPrice > 0) {
    total += copyrightPrice;
    extraOptions.push('저작권 구매');
  }

  if (privateOption?.checked) {
    total += Number(privateOption.dataset.price) || 0;
    extraOptions.push('비공개 요청');
  }

  // 표시
  priceEl.textContent = total.toLocaleString() + '원';

  estimateTextEl.textContent = [
    `1. ${nicknameInput.value || '-'}`,
    `2. ${platformInput.value || '-'}`,
    `3. ${selectedOption?.text || '-'}`,
    `4. ${selectedOptions.length ? selectedOptions.join(', ') : '없음'}`,
    `5. ${extraOptions.length ? extraOptions.join(', ') : '없음'}`,
    `6. ${expressionInput.value || '-'}`,
    `7. ${characterDescInput.value || '-'}`,
    `8. ${extraDescInput.value || '-'}`,
  ].join('\n');
}

//////////////////////
// 5. 이벤트 연결
//////////////////////

workTypeSelect.addEventListener('change', updateOptionSections);

[
  nicknameInput,
  platformInput,
  expressionInput,
  characterDescInput,
  extraDescInput
].forEach(el => el.addEventListener('input', updateEstimate));

optionCheckboxes.forEach(cb =>
  cb.addEventListener('change', updateEstimate)
);

copyrightSelect?.addEventListener('change', updateEstimate);
privateOption?.addEventListener('change', updateEstimate);

//////////////////////
// 6. 초기 실행
//////////////////////

updateOptionSections();
updateEstimate();

//////////////////////
// 7. 메뉴 버튼 스크롤 이동
//////////////////////

const menuButtons = document.querySelectorAll('.menu-btn');

menuButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const targetEl = document.getElementById(targetId);

    if (!targetEl) return;

    targetEl.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });
});

//////////////////////
// 8. 우측 하단 MENU 버튼 → 메뉴 리스트로 이동
//////////////////////

const menuBackBtn = document.getElementById('menuBackBtn');
const menuList = document.getElementById('menuList');

menuBackBtn?.addEventListener('click', () => {
  menuList?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
});

//////////////////////
// 10. 쇼케이스 초기 영상 세팅
//////////////////////

const showcaseData = document.querySelectorAll('.showcase-data > div');
const carouselItems = document.querySelectorAll('.carousel-item iframe');
const showcaseDesc = document.querySelector('.showcase-desc');

if (showcaseData.length > 0 && carouselItems.length > 0) {
  const first = showcaseData[0];

  // 중앙 iframe에 영상 넣기
  carouselItems[1].src = first.dataset.video;

  // 설명 텍스트
  showcaseDesc.innerHTML = first.dataset.desc;
}

////////////////////////////
// 쇼케이스 영상 초기 세팅 (필수)
////////////////////////////
document.addEventListener('DOMContentLoaded', () => {
  const dataItems = document.querySelectorAll('.showcase-data > div');
  const carouselItems = document.querySelectorAll('.carousel-item');
  const desc = document.querySelector('.showcase-desc');

  if (!dataItems.length) return;

  const total = dataItems.length;
  let currentIndex = 0;

  function setVideo(index) {
    const prev = (index - 1 + total) % total;
    const next = (index + 1) % total;

    carouselItems[0].querySelector('iframe').src =
      dataItems[prev].dataset.video;

    carouselItems[1].querySelector('iframe').src =
      dataItems[index].dataset.video;

    carouselItems[2].querySelector('iframe').src =
      dataItems[next].dataset.video;

    desc.innerHTML = dataItems[index].dataset.desc;
  }

  // 최초 1회 무조건 실행
  setVideo(currentIndex);

  // 버튼
  document.querySelector('.showcase-btn.prev').onclick = () => {
    currentIndex = (currentIndex - 1 + total) % total;
    setVideo(currentIndex);
  };

  document.querySelector('.showcase-btn.next').onclick = () => {
    currentIndex = (currentIndex + 1) % total;
    setVideo(currentIndex);
  };
});

//////////////////////
// 11. 양식 복사 버튼
//////////////////////

const copyFormBtn = document.getElementById('copyFormBtn');

copyFormBtn?.addEventListener('click', () => {
  const textToCopy = estimateTextEl.textContent;

  if (!textToCopy || textToCopy.trim() === '') {
    alert('복사할 내용이 없습니다.');
    return;
  }

  navigator.clipboard.writeText(textToCopy)
    .then(() => {
      alert('신청 양식이 복사되었습니다!');
    })
    .catch(() => {
      alert('복사에 실패했습니다. 브라우저 권한을 확인해주세요.');
    });
});

//////////////////////
// 12. 신청 양식 초기화
//////////////////////

resetFormBtn?.addEventListener('click', () => {
  const confirmReset = confirm('작성한 내용을 모두 초기화할까요?');

  if (!confirmReset) return;

  resetForm();
});

function resetForm() {
  // 1. 기본 입력값 초기화
  nicknameInput.value = '';
  platformInput.value = '';
  expressionInput.value = '';
  characterDescInput.value = '';
  extraDescInput.value = '';

  // 2. 작업 종류 기본값으로
  workTypeSelect.selectedIndex = 0;

  // 3. 체크박스 전부 해제
  optionCheckboxes.forEach(cb => {
    cb.checked = false;
  });

  // 4. 수량 옵션 초기화
  quantityOptions.forEach(option => {
    const valueEl = option.querySelector('.qty-value');
    const minusBtn = option.querySelector('.qty-btn.minus');
    const plusBtn = option.querySelector('.qty-btn.plus');

    if (valueEl) valueEl.textContent = '0';
    if (minusBtn) minusBtn.disabled = true;
    if (plusBtn) plusBtn.disabled = false;
  });

  // 5. 기타 옵션
  copyrightSelect.value = '0';
  privateOption.checked = false;

  // 6. 옵션 섹션 상태 갱신
  updateOptionSections();

  // 7. 견적 다시 계산
  updateEstimate();
}

// 부모 페이지로부터 오는 메시지 수신
window.addEventListener('message', function(e) {
    // 보안을 위해 특정 도메인만 허용하려면 e.origin을 체크할 수 있습니다.
    if (e.data.type === 'SCROLL_TO') {
        const targetId = e.data.target;
        // 이전 답변에서 추가한 id값(portfolio, illust 등)을 가진 요소를 찾습니다.
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
            // 해당 위치로 부드럽게 스크롤
            window.scrollTo({
                top: targetElement.offsetTop,
                behavior: 'smooth'
            });
        }
    }
});