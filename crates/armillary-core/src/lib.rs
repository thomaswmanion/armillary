//! Core rolling traffic aggregation primitives for Armillary.
//!
//! Designed to be compiled as both a native Rust library (`rlib`) and a
//! dynamic library / addon (`cdylib`) for Bun integration via N-API or WASM.

/// Fixed-window rolling telemetry aggregate for a single topology edge.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct RollingBucket {
    pub request_count: u64,
    pub error_count: u64,
    pub total_latency_us: u64,
    pub max_latency_us: u64,
}

impl RollingBucket {
    pub fn new() -> Self {
        Self::default()
    }

    /// Record a single observed span/request duration in microseconds.
    pub fn record_span(&mut self, duration_us: u64, is_error: bool) {
        self.request_count = self.request_count.saturating_add(1);
        if is_error {
            self.error_count = self.error_count.saturating_add(1);
        }
        self.total_latency_us = self.total_latency_us.saturating_add(duration_us);
        if duration_us > self.max_latency_us {
            self.max_latency_us = duration_us;
        }
    }

    /// Merge another bucket from the same edge/window into this bucket.
    pub fn merge(&mut self, other: &Self) {
        self.request_count = self.request_count.saturating_add(other.request_count);
        self.error_count = self.error_count.saturating_add(other.error_count);
        self.total_latency_us = self.total_latency_us.saturating_add(other.total_latency_us);
        if other.max_latency_us > self.max_latency_us {
            self.max_latency_us = other.max_latency_us;
        }
    }

    /// Ratio of errored requests in `[0.0, 1.0]`.
    pub fn error_rate(&self) -> f64 {
        if self.request_count == 0 {
            return 0.0;
        }
        self.error_count as f64 / self.request_count as f64
    }

    /// Mean latency in milliseconds.
    pub fn avg_latency_ms(&self) -> f64 {
        if self.request_count == 0 {
            return 0.0;
        }
        (self.total_latency_us as f64 / self.request_count as f64) / 1_000.0
    }

    /// Requests per second across a window of `window_seconds`.
    pub fn rps(&self, window_seconds: f64) -> f64 {
        if window_seconds <= 0.0 {
            return 0.0;
        }
        self.request_count as f64 / window_seconds
    }
}

#[cfg(test)]
mod tests {
    use super::RollingBucket;

    #[test]
    fn empty_bucket_is_zeroed() {
        let bucket = RollingBucket::new();
        assert_eq!(bucket.error_rate(), 0.0);
        assert_eq!(bucket.avg_latency_ms(), 0.0);
        assert_eq!(bucket.rps(10.0), 0.0);
    }

    #[test]
    fn records_and_aggregates_spans() {
        let mut bucket = RollingBucket::new();
        bucket.record_span(12_000, false);
        bucket.record_span(28_000, true);
        bucket.record_span(20_000, false);

        assert_eq!(bucket.request_count, 3);
        assert_eq!(bucket.error_count, 1);
        assert_eq!(bucket.max_latency_us, 28_000);
        assert!((bucket.avg_latency_ms() - 20.0).abs() < 1e-6);
        assert!((bucket.error_rate() - (1.0 / 3.0)).abs() < 1e-6);
        assert!((bucket.rps(10.0) - 0.3).abs() < 1e-6);
    }

    #[test]
    fn merges_two_buckets() {
        let mut a = RollingBucket::new();
        a.record_span(5_000, false);

        let mut b = RollingBucket::new();
        b.record_span(15_000, true);
        b.record_span(40_000, false);

        a.merge(&b);
        assert_eq!(a.request_count, 3);
        assert_eq!(a.error_count, 1);
        assert_eq!(a.max_latency_us, 40_000);
        assert!((a.avg_latency_ms() - 20.0).abs() < 1e-6);
    }
}
