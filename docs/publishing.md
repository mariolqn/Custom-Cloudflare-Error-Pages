# Publishing and rollback

## Optional R2 sync

The [sync workflow](../.github/workflows/sync-to-r2.yml) runs the shared test suite on pushes to `main` and manual dispatches. Only a passing run on `main` can publish. Pull requests, scheduled checks and the standalone test workflow have no R2 credentials.

Without R2 secrets, a push runs the tests and skips uploading. Download the `cloudflare-error-pages` artifact for manual hosting. Partial settings or an explicit sync with missing credentials fail the upload step.

Use a dedicated bucket and a bucket-scoped **Object Read & Write** token. Set the following repository secrets in **Settings → Secrets and variables → Actions**. Cloudflare documents [R2 access keys](https://developers.cloudflare.com/r2/api/tokens/) and [S3-compatible endpoints](https://developers.cloudflare.com/r2/examples/aws/aws-cli/).

| GitHub secret          | Value                                                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `R2_ACCESS_KEY_ID`     | R2 access key ID                                                                                                                                                        |
| `R2_SECRET_ACCESS_KEY` | Corresponding secret access key                                                                                                                                         |
| `R2_ENDPOINT`          | `<account-id>.r2.cloudflarestorage.com` or a [jurisdiction endpoint](https://developers.cloudflare.com/r2/reference/data-location/#using-jurisdictions-with-the-s3-api) |
| `R2_BUCKET_NAME`       | Destination bucket name, without a URL or path                                                                                                                          |

The upload step maps the first two secrets to the AWS CLI’s credential environment variables. It uses region `auto`, compares each uploaded file with a fresh download and stops on a mismatch. Only the nine filenames in [the catalog](../src/pages.ts) are eligible. It never deletes objects or edits live Cloudflare settings.

To republish, choose **Actions → Sync HTML files to R2 → Run workflow** on `main`. Configure a [public hostname](https://developers.cloudflare.com/r2/buckets/public-buckets/) for the source files or use a different public HTTPS host. The S3 API endpoint is for the uploader. Give Cloudflare the public HTML URL.

## Verify a change

1. Check the upload job for the tested commit. If any upload failed, fix the problem and rerun the workflow. Earlier objects may already have changed.
2. Fetch a public source URL. Confirm its status, content type and literal placeholders. A direct browser visit may show sample values under **Template preview**. Inspect the source with `curl` to see the original tokens.
3. In [Error Pages](https://developers.cloudflare.com/rules/custom-errors/edit-error-pages/), choose **Fetch custom page again** for each updated type. Preview the result before rolling out further changes.
4. On a staging hostname, verify the real Ray ID, hidden IP, diagnostic and widget where applicable. Complete the challenge and confirm the requested destination loads. Keep challenge scripts and paths under `/cdn-cgi/challenge-platform/` available.

```sh
curl --fail --silent --show-error --dump-header - \
  https://errors.example.com/500.html --output /tmp/500-preview.html
grep '::CLOUDFLARE_ERROR_500S_BOX::' /tmp/500-preview.html
```

## Troubleshoot

- **Cloudflare cannot fetch the URL.** Check that the host is public, the file is present and no rule blocks or challenges the fetch. See [Cloudflare’s troubleshooting guide](https://developers.cloudflare.com/rules/custom-errors/troubleshooting/).
- **The default or an older page appears.** Confirm the selected type, re-fetch the source and check the zone-level override. Check for matching [Custom Error Rules or rule-specific responses](https://developers.cloudflare.com/rules/custom-errors/).
- **A challenge stalls.** Check that there is one `::CF_WIDGET_BOX::` in the body and that header transforms exclude challenge responses. Follow the [challenge configuration guide](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/additional-configuration/).
- **The theme or copy button is missing.** Check whether scripts are disabled or a content policy blocked them. Serve the built files unchanged. A minifier that rewrites JavaScript can invalidate the script hash on ordinary error pages.

## Roll back

Choose **Cloudflare default page** for the affected type to restore the provider’s page immediately. To restore a prior design, revert the source and generated files together on `main`, let the checks and sync complete, then re-fetch the relevant URL. Restoring an R2 object alone leaves Cloudflare’s stored copy unchanged.
