package middleware

import (
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

const window = time.Minute

type visitor struct {
	start time.Time
	count int
}

// PerMinute allows max requests per client address in a fixed window of a minute.
// Routes that share the returned handler share the limit.
func PerMinute(max int) gin.HandlerFunc {
	var mu sync.Mutex
	visitors := map[string]*visitor{}

	// wait is 0 when the request may go on.
	wait := func(ip string) time.Duration {
		now := time.Now()
		mu.Lock()
		defer mu.Unlock()
		if len(visitors) > 10000 { // bound the memory: drop ended windows
			for k, v := range visitors {
				if now.Sub(v.start) >= window {
					delete(visitors, k)
				}
			}
		}
		v, ok := visitors[ip]
		if !ok || now.Sub(v.start) >= window {
			visitors[ip] = &visitor{start: now, count: 1}
			return 0
		}
		if v.count >= max {
			return window - now.Sub(v.start)
		}
		v.count++
		return 0
	}

	return func(c *gin.Context) {
		if left := wait(c.ClientIP()); left > 0 {
			c.Header("Retry-After", strconv.Itoa(int(left.Seconds())+1))
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{"error": "Too many requests. Wait a minute and try again."})
			return
		}
		c.Next()
	}
}
