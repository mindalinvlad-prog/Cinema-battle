interface HomeOnlineLobbyViewProps {
  header: string;
  leagueName: string;
  points: number;
  pointsLabel: string;
}

export function HomeOnlineLobbyView({
  header,
  leagueName,
  points,
  pointsLabel
}: HomeOnlineLobbyViewProps) {
  return (
    <div className="cb-modes-page cb-modes-page--online">
      <section className="cb-section-block" aria-label={header}>
        <div className="cb-section-heading">{header}</div>
        <div className="cb-online-lobby-card">
          <div className="cb-online-lobby-card__top">
            <span className="cb-online-lobby-card__league cb-card-title-glow">
              {leagueName}
            </span>
            <span className="cb-online-lobby-card__pts">
              {pointsLabel}: {points}
            </span>
          </div>
          <div className="cb-online-lobby-card__sub">
            Свайпни вправо для возврата в офлайн
          </div>
        </div>
      </section>
    </div>
  );
}