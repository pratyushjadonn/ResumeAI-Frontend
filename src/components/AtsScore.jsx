import ScoreRing from "./ScoreRing";

const AtsScore = ({ score = 0, loading = false, error = "" }) => {
  if (loading) {
    return <p>Loading ATS score...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <div style={{ textAlign: "center" }}>
      <ScoreRing score={score} size={100} />
      <p className="text-sm text-muted mt-3">Current ATS score: {score}</p>
    </div>
  );
};

export default AtsScore;
