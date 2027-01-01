import React, { useEffect, useState } from "react";

const getRemainingTime = (expiryDate) => {
  if (typeof expiryDate !== "number" || !Number.isFinite(expiryDate)) {
    return 0;
  }

  return Math.max(0, expiryDate - Date.now());
};

const Countdown = ({ expiryDate }) => {
  const [remainingTime, setRemainingTime] = useState(() =>
    getRemainingTime(expiryDate)
  );

  useEffect(() => {
    setRemainingTime(getRemainingTime(expiryDate));

    if (
      typeof expiryDate !== "number" ||
      !Number.isFinite(expiryDate) ||
      expiryDate <= Date.now()
    ) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const nextRemainingTime = getRemainingTime(expiryDate);
      setRemainingTime(nextRemainingTime);

      if (nextRemainingTime === 0) {
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [expiryDate]);

  if (typeof expiryDate !== "number" || !Number.isFinite(expiryDate)) {
    return null;
  }

  const totalSeconds = Math.floor(remainingTime / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <div className="de_countdown">
      {hours}h {minutes}m {seconds}s
    </div>
  );
};

export default Countdown;
