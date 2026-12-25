package storage

import (
	"context"
	"testing"
)

func TestRewriteURL(t *testing.T) {
	internalURL := "http://rustfs:9000/paca/avatars/workspace_logo/upload?X-Amz-Signature=abc"

	t.Run("prefers explicit PublicURL", func(t *testing.T) {
		c := &S3Client{cfg: S3Config{
			Endpoint:  "rustfs:9000",
			PublicURL: "https://files.example.com/storage/",
		}}
		ctx := WithRequestOrigin(context.Background(), "http://192.168.50.100:3000")

		got := c.rewriteURL(ctx, internalURL)
		want := "https://files.example.com/storage/paca/avatars/workspace_logo/upload?X-Amz-Signature=abc"
		if got != want {
			t.Fatalf("rewriteURL = %q, want %q", got, want)
		}
	})

	t.Run("derives base from request origin when PublicURL is empty", func(t *testing.T) {
		c := &S3Client{cfg: S3Config{Endpoint: "rustfs:9000"}}
		ctx := WithRequestOrigin(context.Background(), "http://192.168.50.100:3000")

		got := c.rewriteURL(ctx, internalURL)
		want := "http://192.168.50.100:3000/storage/paca/avatars/workspace_logo/upload?X-Amz-Signature=abc"
		if got != want {
			t.Fatalf("rewriteURL = %q, want %q", got, want)
		}
	})

	t.Run("leaves URL alone without PublicURL or request origin", func(t *testing.T) {
		c := &S3Client{cfg: S3Config{Endpoint: "rustfs:9000"}}

		if got := c.rewriteURL(context.Background(), internalURL); got != internalURL {
			t.Fatalf("rewriteURL = %q, want unchanged %q", got, internalURL)
		}
	})

	t.Run("leaves direct AWS S3 URLs alone", func(t *testing.T) {
		c := &S3Client{cfg: S3Config{Endpoint: ""}}
		awsURL := "https://paca.s3.us-east-1.amazonaws.com/key?X-Amz-Signature=abc"
		ctx := WithRequestOrigin(context.Background(), "http://192.168.50.100:3000")

		if got := c.rewriteURL(ctx, awsURL); got != awsURL {
			t.Fatalf("rewriteURL = %q, want unchanged %q", got, awsURL)
		}
	})
}
