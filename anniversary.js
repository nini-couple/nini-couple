
const anniversaryDate = new Date(2026, 4, 14);

function getAnniversaryInfo() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let years = today.getFullYear() - anniversaryDate.getFullYear();
  let months = today.getMonth() - anniversaryDate.getMonth();
  let days = today.getDate() - anniversaryDate.getDate();

  if (days < 0) {
    months--;
    const previousMonth = new Date(
      today.getFullYear(),
      today.getMonth(),
      0
    );
    days += previousMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  let nextAnniversary = new Date(
    today.getFullYear(),
    4,
    14
  );

  if (today >= nextAnniversary) {
    nextAnniversary = new Date(
      today.getFullYear() + 1,
      4,
      14
    );
  }

  const countdown = Math.ceil(
    (nextAnniversary - today) / (1000 * 60 * 60 * 24)
  );

  return {
    years,
    months,
    days,
    countdown
  };
}

export function updateAnniversaryCounter() {
  const counter = document.getElementById('anniversary-counter');
  const countdown = document.getElementById('anniversary-countdown');

  if (!counter || !countdown) return;

  const info = getAnniversaryInfo();

  counter.textContent =
    `${info.years} Years, ${info.months} Months, ${info.days} Days`;

  countdown.textContent =
    `${info.countdown} Days Until Our Next Anniversary ❤️`;
}
