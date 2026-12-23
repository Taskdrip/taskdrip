import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { buildCourseBridgePaidEdition, buildCourseBridgeWordPressOrgEdition } from "../server/coursebridge-plugin";
import { getOfflineLicensePublicKeyBase64, makeLicenseKey } from "../server/plugin-licensing";
import { buildPluginReleaseFiles, normalizeGeneratedEdition } from "../server/wp-plugin-release";
import { buildPluginLicensePlans, PLUGIN_LICENSE_PLAN_OPTIONS } from "../shared/plugin-plan-utils";

const project = {
  slug: "coursebridge-learnpresswoo-connector",
  name: "CourseBridge LearnpressWOO Connector",
  version: "2.4.2",
  author: "Taskdrip",
  shortDescription: "Connect WooCommerce purchases and LearnPress courses.",
  description: "Connect WooCommerce products to LearnPress courses and manage student enrollments.",
  features: [
    "Link WooCommerce products to multiple LearnPress courses.",
    "Search course buyers and WordPress users by email.",
    "Create consent-based email campaigns using Resend or WordPress email.",
  ],
  releaseNotes: "CourseBridge LearnpressWOO Connector 2.4.2 adds Ed25519-signed offline-verifiable license keys and an optional License Server URL override.",
  seoKeywords: "LearnPress WooCommerce, WooCommerce course enrollment, WordPress email marketing",
  licenseApiBaseUrl: "https://taskdrip.online",
};

test("Paid CourseBridge release maps products and exposes assigned courses", () => {
  const paid = buildCourseBridgePaidEdition(project);
  const release = buildPluginReleaseFiles(project, "paid", paid.files);
  assert.ok(Object.values(paid.files).reduce((total, file) => total + file.length, 0) <= 132_000);
  const admin = paid.files["includes/class-course-admin.php"];
  const expiry = paid.files["includes/class-course-expiry.php"];
  const audience = paid.files["includes/class-audience.php"];
  const bridge = paid.files["includes/class-bridge.php"];
  const campaigns = paid.files["includes/class-admin.php"];
  const consentAdmin = paid.files["includes/class-consent-admin.php"];
  const core = paid.files["includes/class-core.php"];
  const mailer = paid.files["includes/class-resend.php"];
  const adminCss = paid.files["assets/css/admin.css"];
  const main = paid.files[paid.mainFile];
  const licenseClient = release.files["includes/class-taskdrip-license.php"];
  const readme = release.files["readme.txt"];

  assert.ok(admin, "course assignment admin module is included");
  assert.ok(expiry, "expiry editing is packaged as a separate module");
  assert.ok(audience, "all-user contact audience is packaged");
  assert.ok(consentAdmin, "purchaser consent admin module is packaged separately");
  assert.match(main, /class-course-admin\.php/);
  assert.match(main, /class-course-expiry\.php/);
  assert.match(main, /class-consent-admin\.php/);
  assert.match(main, /\(new TDLPW_Consent_Admin\(\)\)->run\(\)/);
  assert.equal((main.match(/\(new TDLPW_Consent_Admin\(\)\)->run\(\)/g) || []).length, 1);
  assert.equal((main.match(/class-consent-admin\.php/g) || []).length, 1);
  assert.match(admin, /admin_post_tdlpw_assign_course/);
  assert.match(admin, /admin_post_tdlpw_update_course_expiry/);
  assert.match(admin, /admin_post_tdlpw_cancel_course_access/);
  assert.match(admin, /wp_ajax_tdlpw_search_users/);
  assert.match(admin, /search_columns.*user_login.*user_email.*display_name/s);
  assert.match(admin, /Find a user by name, username, or email/);
  assert.match(admin, /var requestId=0/);
  assert.match(admin, /Select one of the matching users/);
  assert.match(admin, /admin_post_tdlpw_save_product_courses/);
  assert.match(admin, /check_admin_referer\('tdlpw_save_product_courses'\)/);
  assert.match(admin, /update_post_meta\(\$product_id, '_tdlpw_course_ids', \$valid\)/);
  assert.match(admin, /check_admin_referer\('tdlpw_assign_course'\)/);
  assert.match(admin, /current_user_can\('manage_options'\)/);
  assert.match(admin, /TDLPW_Bridge::enroll_user_in_course/);
  assert.match(admin, /tdlpw_course_access/);
  assert.match(admin, /TDLPW_Course_Expiry::render_input/);
  assert.match(expiry, /expires_at/);
  assert.match(expiry, /getLastErrors\(\)/);
  assert.match(expiry, /new DateTimeImmutable\('today', \$timezone\)/);
  assert.match(expiry, /Leave blank for no expiry/);
  assert.match(expiry, /Update expiry/);
  assert.match(admin, /Student course access/);
  assert.match(admin, /Cancel access/);
  assert.match(admin, /tdlpw_reconcile_paid_course_orders/);
  assert.match(bridge, /learn_press_get_user/);
  assert.match(bridge, /\\LearnPress\\Models\\UserItems\\UserCourseModel/);
  assert.match(bridge, /\$course_item->save\(\)/);
  assert.match(bridge, /Some LearnPress versions expose neither UserCourseModel nor an enroll method/);
  assert.match(bridge, /SHOW COLUMNS FROM/);
  assert.match(bridge, /\$wpdb->insert\(\$table, \$values\)/);
  assert.match(bridge, /SELECT status FROM .*user_item_id/s);
  assert.match(bridge, /learn-press\/user\/course-enrolled/);
  assert.match(bridge, /'purchase', \$order->get_id\(\)/);
  assert.match(bridge, /set_course_enrollment_status/);
  assert.match(bridge, /woocommerce_account_dashboard/);
  assert.match(bridge, /Start \/ continue course/);
  assert.match(bridge, /woocommerce_checkout_registration_required/);
  assert.match(bridge, /tdlpw_sync_mapped_product/);
  assert.match(bridge, /update_meta_data\('_tdlpw_marketing_optin_at'/);
  assert.match(bridge, /_tdlpw_marketing_optin_at/);
  assert.match(bridge, /'tdlpw_email_marketing_optin_source', 'checkout'/);
  assert.match(bridge, /woocommerce_order_status_completed/);
  assert.match(bridge, /order->get_meta\('_tdlpw_marketing_optin', true\) === '1'/);
  assert.match(bridge, /Do not let an old paid order[\s\S]*?override an unsubscribe/i);
  assert.match(core, /tdlpw_email_marketing_optout_at/);
  assert.match(campaigns, /email_provider/);
  assert.match(campaigns, /TDLPW_Audience::rows\(\$filters\)/);
  assert.match(campaigns, /array_intersect\(\$selected, \$eligible_ids\)/);
  assert.match(mailer, /WordPress email \(wp_mail\)/);
  assert.match(campaigns, /Contacts & Campaigns/);
  assert.match(campaigns, /wp_editor\('', 'tdlpw_email_message'/);
  assert.match(campaigns, /quicktags' => true/);
  assert.match(campaigns, /wp_enqueue_media/);
  assert.match(campaigns, /data-tdlpw-insert-token/);
  assert.match(campaigns, /tdlpw_send_test_email/);
  assert.match(campaigns, /TDLPW_Consent_Admin::render_form\(\$filters, \$bulk_optin_count\)/);
  assert.match(campaigns, /TDLPW_Consent_Admin::render_action\(\$row\)/);
  assert.match(consentAdmin, /admin_post_tdlpw_opt_in_customer/);
  assert.match(consentAdmin, /public function opt_in_customer\(\)/);
  assert.match(consentAdmin, /check_admin_referer\('tdlpw_opt_in_customer'\)/);
  assert.match(consentAdmin, /absint\(\$row\['orders'\] \?\? 0\) > 0/);
  assert.match(consentAdmin, /form="tdlpw-optin-form"/);
  assert.match(consentAdmin, /name="bulk_mode" value="selected"/);
  assert.match(consentAdmin, /name="bulk_mode" value="all"/);
  assert.match(consentAdmin, /name="selected_ids\[\]"/);
  assert.match(consentAdmin, /array_intersect\(\$selected_ids, array_map\('absint', array_keys\(\$eligible_ids\)\)\)/);
  assert.match(consentAdmin, /TDLPW_Audience::rows\(\$filters\)/);
  assert.match(consentAdmin, /current_user_can\('manage_options'\)/);
  assert.match(consentAdmin, /including people who may have unsubscribed/);
  assert.match(campaigns, /TDLPW_Consent_Admin::render_select_action\(\$row\)/);
  assert.match(campaigns, /selected across contact pages/);
  assert.match(campaigns, /data-tdlpw-optin-select-page/);
  assert.match(consentAdmin, /'tdlpw_email_marketing_optin_source', 'admin'/);
  assert.match(consentAdmin, /purchaser was opted in to email campaigns/);
  assert.match(campaigns, /name="search"/);
  assert.match(campaigns, /Search name or email/);
  assert.match(campaigns, /name="recipient_ids\[\]"/);
  assert.match(campaigns, /opt in selected purchasers across pages or all matching purchasers at once/);
  assert.match(campaigns, /name="course"/);
  assert.match(campaigns, /Select all opted-in contacts on this page/);
  assert.match(mailer, /array_chunk\(\$emails, 100\)/);
  assert.doesNotMatch(campaigns, /Maximum 100 selected recipients per send/);
  assert.match(campaigns, /selected across contact pages/);
  assert.match(campaigns, /id="tdlpw-campaign-form"/);
  assert.match(campaigns, /window\.tinymce\.triggerSave\(\)/);
  assert.match(campaigns, /tdlpw-campaign-recipients:/);
  assert.match(campaigns, /sessionStorage\.setItem/);
  assert.match(campaigns, /sessionStorage\.removeItem/);
  assert.match(campaigns, /tdlpw-campaign-selection-summary/);
  assert.match(campaigns, /selected across contact pages/);
  assert.match(campaigns, /Next contacts/);
  assert.match(campaigns, /Select at least one opted-in contact before sending/);
  assert.doesNotMatch(campaigns, /theindustryminer\.com|October 12, 2026|Industry Miner/);
  assert.match(campaigns, /WordPress contacts\. Search by email or name/);
  assert.match(campaigns, /\$row\['optin'\] \? '<input type="checkbox"/);
  assert.match(audience, /get_users\(array\(/);
  assert.match(audience, /'number' => \$user_batch_size/);
  assert.match(audience, /'fields' => 'all'/);
  assert.match(audience, /stripos\(\$row\['email'\], \$search\)/);
  assert.match(audience, /stripos\(\$row\['name'\], \$search\)/);
  assert.match(audience, /get_user_meta\(\$id, 'tdlpw_email_marketing_optin', true\) === '1'/);
  assert.match(mailer, /get_user_meta\(\$user_id, 'tdlpw_email_marketing_optin', true\) !== '1'/);
  assert.match(campaigns, /Product and course filters limit the recipients/);
  assert.match(mailer, /wp_mail\(/);
  assert.match(mailer, /api\.resend\.com\/emails\/batch/);
  assert.match(mailer, /api\.resend\.com\/emails'/);
  assert.match(mailer, /public static function send_test_email/);
  assert.match(mailer, /\{\{first_name\}\}/);
  assert.match(mailer, /\{\{unsubscribe_url\}\}/);
  assert.match(mailer, /tdlpw_email_marketing_optin/);
  assert.match(mailer, /List-Unsubscribe/);
  assert.match(campaigns, /Settings saved\. Resend is now selected/);
  assert.match(campaigns, /\$settings\['email_provider'\] = 'resend'/);
  assert.match(campaigns, /admin_post_tdlpw_send_test_email/);
  assert.match(licenseClient, /upgrader_pre_download/);
  assert.match(licenseClient, /public static function fresh_update_package/);
  assert.match(licenseClient, /self::get_update\( true \)/);
  assert.match(licenseClient, /public static function clear_update_state/);
  assert.match(licenseClient, /delete_site_transient\( 'update_plugins' \)/);
  assert.match(licenseClient, /version_compare\( sanitize_text_field\( \$update\['version'\] \), self::\$version, '<=' \)/);
  assert.match(licenseClient, /unset\( \$transient->response\[self::\$plugin_file\]/);
  assert.match(licenseClient, /'features' => wpautop/);
  assert.match(licenseClient, /'installation' => wpautop/);
  assert.match(licenseClient, /update_option\( self::state_option\(\), \$state, false \)/);
  assert.match(licenseClient, /\$state\['cadence'\] === 'lifetime'/);
  assert.match(licenseClient, /error_message_for_status/);
  assert.match(main, /tdlpw_db_schema_version/);
  assert.match(main, /TDLPW_Activator::activate\(\)/);
  assert.match(readme, /= 2\.4\.2 =/);
  assert.match(readme, /optional checkout checkbox records marketing consent.*only after successful payment/i);
  assert.match(readme, /Tags:.*learnpress-woocommerce/i);
  assert.match(readme, /== Changelog ==/);
  assert.match(readme, /HTML editor/);
  assert.match(readme, /administrator opt-in/i);
  assert.ok(adminCss.includes(".tdlpw-subscription"), "campaign subscription display is styled");
  const bannerData = campaigns.match(/src="data:image\/svg\+xml;base64,([^"]+)"/);
  assert.ok(bannerData, "campaign header artwork is embedded in the generated admin page");
  assert.match(Buffer.from(bannerData[1], "base64").toString("utf8"), /Course updates, delivered\./);

  const studio = readFileSync(new URL("../server/plugin-studio.ts", import.meta.url), "utf8");
  assert.match(studio, /version: "2\.4\.2"/);
  assert.match(studio, /releaseNotes:.*CourseBridge LearnpressWOO Connector 2\.4\.2/s);
});

test("Paid CourseBridge ZIP contains one WordPress plugin entry", () => {
  const paid = buildCourseBridgePaidEdition(project);
  const release = buildPluginReleaseFiles(project, "paid", paid.files);
  const entries = Object.entries(release.files)
    .filter(([path, source]) => path.endsWith(".php") && /Plugin Name\s*:/i.test(source));

  assert.match(paid.files[paid.mainFile], /includes\/class-course-admin\.php/);
  assert.match(paid.files[paid.mainFile], /includes\/class-audience\.php/);
  assert.match(paid.files[paid.mainFile], /includes\/class-resend\.php/);
  assert.deepEqual(entries.map(([path]) => path), [`${project.slug}.php`]);
  assert.match(release.files[`${project.slug}.php`], /Plugin Name:\s*CourseBridge LearnpressWOO Connector/);
  assert.match(release.files["readme.txt"], /^=== CourseBridge LearnpressWOO Connector ===/);
});

test("CourseBridge WordPress.org candidate has directory metadata and no commercial updater", () => {
  const release = buildCourseBridgeWordPressOrgEdition(project);
  const readme = release.files["readme.txt"];
  const main = release.files[`${project.slug}.php`];
  const phpFiles = Object.entries(release.files).filter(([path]) => path.endsWith(".php"));

  assert.equal(release.folderSlug, project.slug);
  assert.match(readme, /^=== CourseBridge LearnpressWOO Connector ===/);
  assert.match(readme, /^Tested up to: 7\.1$/m);
  assert.match(readme, /^Stable tag: 2\.4\.2$/m);
  assert.match(readme, /^License: GPLv2 or later$/m);
  const shortDescription = readme.match(/^License URI:.*\n\n([^\n]+)$/m)?.[1];
  assert.ok(shortDescription && shortDescription.length <= 150, "directory short description stays within WordPress.org's 150-character limit");
  assert.match(main, /Text Domain: coursebridge-learnpresswoo-connector/);
  assert.match(main, /Description: Connect WooCommerce products to LearnPress courses and enroll buyers after confirmed payment\./);
  assert.doesNotMatch(main, /Licensed standalone plugin/);
  assert.doesNotMatch(main, /TDLPW_SINGLE_PAID_PLUGIN/);
  assert.doesNotMatch(JSON.stringify(release.files), /site_transient_update_plugins|auto_update_plugin|plugins_api|Update URI:|class-taskdrip-license/i);
  assert.ok(Object.keys(release.files).every((path) => !/\.md$/i.test(path)), "directory ZIP excludes nonstandard Markdown files");
  assert.deepEqual(
    phpFiles.filter(([, source]) => /Plugin Name\s*:/i.test(source)).map(([path]) => path),
    [`${project.slug}.php`],
  );

  const bridge = release.files["includes/class-bridge.php"];
  const admin = release.files["includes/class-admin.php"];
  const audience = release.files["includes/class-audience.php"];
  const core = release.files["includes/class-core.php"];
  const allPhp = phpFiles.map(([, source]) => source).join("\n");
  assert.doesNotMatch(allPhp, /,\s*['"]taskdrip['"]\s*\)/i, "directory edition uses its own text domain");
  for (const [path, source] of phpFiles) {
    const lines = source.split("\n");
    lines.forEach((line, index) => {
      if (/\b(?:__|_n|_x|_nx)\s*\(\s*['"][^'"]*%(?:\d+\$)?[sdif]/.test(line)) {
        assert.match(lines[index - 1] || "", /translators:/i, `${path}:${index + 1} documents its translation placeholders`);
      }
    });
  }
  assert.match(admin, /wp_kses\(\$latest_order/);
  assert.match(bridge, /%i WHERE/);
  assert.match(bridge, /CourseBridge enrolled the customer/);
  assert.match(admin, /%i WHERE/);
  assert.match(audience, /%i WHERE/);
  assert.match(core, /%i WHERE user_id = %d/);
  assert.match(core, /%i SET user_id = NULL/);
  assert.match(release.files["includes/class-course-admin.php"], /%i/);
  assert.match(release.files["includes/class-course-expiry.php"], /%i/);
});

test("Plugin Studio exposes prices for monthly, yearly, and lifetime licenses", () => {
  assert.deepEqual(
    PLUGIN_LICENSE_PLAN_OPTIONS.map(({ cadence }) => cadence),
    ["monthly", "yearly", "lifetime"],
  );
  assert.deepEqual(
    buildPluginLicensePlans(["monthly", "yearly", "lifetime"], {
      monthly: 15,
      yearly: 120,
      lifetime: 299,
    }).map(({ id, price }) => ({ id, price })),
    [
      { id: "plugin-monthly", price: 15 },
      { id: "plugin-yearly", price: 120 },
      { id: "plugin-lifetime", price: 299 },
    ],
  );
});

test("Admin-issued licenses allow a null purchase in both migration paths", () => {
  const startupMigrations = readFileSync(new URL("../server/startup-migrations.ts", import.meta.url), "utf8");
  const licenseMigration = readFileSync(
    new URL("../migrations/0011_admin_plugin_licenses_nullable_purchase.sql", import.meta.url),
    "utf8",
  );
  assert.match(startupMigrations, /ALTER TABLE IF EXISTS "plugin_licenses" ALTER COLUMN "purchase_id" DROP NOT NULL/);
  assert.match(licenseMigration, /ALTER COLUMN purchase_id DROP NOT NULL/);
});

test("future WordPress.org core builds reject updater hooks, mismatched domains, and undocumented placeholders", () => {
  const generated = (body: string) => ({
    mainFile: "sample-plugin.php",
    shortDescription: "Connect sample courses to paid products.",
    description: "A free plugin for connecting products with courses.",
    features: ["Map products to courses."],
    requirements: ["WordPress 6.2+"],
    files: {
      "sample-plugin.php": `<?php\n/**\n * Plugin Name: Sample Plugin\n * Text Domain: sample-plugin\n */\n${body}\n`,
    },
  });
  const project = { slug: "sample-plugin", name: "Sample Plugin", version: "1.0.0", author: "Example" };
  const releaseProject = {
    ...project,
    shortDescription: "Connect sample courses to paid products.",
    description: "A free plugin for connecting products with courses.",
    testedUpTo: "7.1",
  };

  assert.doesNotThrow(() =>
    normalizeGeneratedEdition(generated("echo esc_html__('Ready', 'sample-plugin');"), project, "core"),
  );
  assert.throws(
    () => normalizeGeneratedEdition(generated("add_filter('site_transient_update_plugins', 'sample_update');"), project, "core"),
    /custom update-checker hooks/,
  );
  assert.throws(
    () => normalizeGeneratedEdition(generated("$wpdb->get_row($table . ' WHERE user_id = %d');"), project, "core"),
    /wrap dynamic SQL in \$wpdb->prepare/,
  );
  assert.throws(
    () => normalizeGeneratedEdition(generated("echo esc_html__('Ready', 'wrong-domain');"), project, "core"),
    /must use the plugin text domain/,
  );
  assert.throws(
    () => normalizeGeneratedEdition(generated("echo esc_html__('Saved for %s', 'sample-plugin');"), project, "core"),
    /translators: comment/,
  );

  const core = normalizeGeneratedEdition(generated("echo esc_html__('Ready', 'sample-plugin');"), releaseProject, "core");
  const release = buildPluginReleaseFiles(releaseProject, "core", core.files);
  const readme = release.files["readme.txt"];
  assert.match(readme, /^=== Sample Plugin Core ===/m);
  assert.match(readme, /^Requires at least: 6\.2$/m);
  assert.match(readme, /^Requires PHP: 7\.4$/m);
  assert.match(readme, /^Tested up to: 7\.1$/m);
  assert.match(readme, /^Stable tag: 1\.0\.0$/m);
  assert.match(readme, /^License: GPLv2 or later$/m);
  assert.ok(Object.keys(release.files).every((path) => !/\.md$/i.test(path)));
  assert.throws(
    () => buildPluginReleaseFiles({ ...releaseProject, testedUpTo: "latest" }, "core", core.files),
    /tested WordPress version/,
  );

  const studio = readFileSync(new URL("../server/plugin-studio.ts", import.meta.url), "utf8");
  assert.match(studio, /check the user's capability separately from the nonce/);
  assert.match(studio, /permission_callback/);
  assert.match(studio, /Escape every dynamic value at the final output context/);
  assert.match(studio, /register the relevant WordPress privacy exporters\/erasers/);
  assert.match(studio, /Never put a custom plugin updater, Update URI header/);
});

test("CourseBridge paid license client activates lifetime and expiring keys and stays active when Taskdrip is offline", () => {
  const prevSecret = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = prevSecret || "test-session-secret-for-coursebridge-ed25519";
  const publicKey = getOfflineLicensePublicKeyBase64();
  assert.ok(publicKey.length > 30, "Ed25519 public key is derived");
  const signedLifetimeKey = makeLicenseKey(project.slug, "lifetime", null);
  const signedMonthlyKey = makeLicenseKey(project.slug, "monthly", new Date(Date.now() + 30 * 86400 * 1000));
  const signedExpiredKey = makeLicenseKey(project.slug, "monthly", new Date(Date.now() - 86400 * 1000));
  const signedWrongSlugKey = makeLicenseKey("other-plugin", "lifetime", null);
  assert.match(signedLifetimeKey, /^TD1\./);

  const paid = buildCourseBridgePaidEdition(project);
  const release = buildPluginReleaseFiles({ ...project, licensePublicKey: publicKey }, "paid", paid.files);
  const tempDir = mkdtempSync(join(tmpdir(), "coursebridge-license-test-"));
  try {
    // Syntax check every generated PHP file in the paid release.
    for (const [filePath, source] of Object.entries(release.files)) {
      if (!filePath.endsWith(".php")) continue;
      const diskPath = join(tempDir, filePath.replace(/\//g, "__"));
      writeFileSync(diskPath, source, "utf8");
      execFileSync("php", ["-l", diskPath], { stdio: "pipe" });
    }

    const licensePath = join(tempDir, "includes__class-taskdrip-license.php");
    const harnessPath = join(tempDir, "harness.php");
    writeFileSync(harnessPath, `<?php
define('ABSPATH', __DIR__ . '/');
define('HOUR_IN_SECONDS', 3600);
define('MINUTE_IN_SECONDS', 60);

$GLOBALS['wp_options'] = array();
$GLOBALS['wp_transients'] = array();
$GLOBALS['wp_next_response'] = null;
$GLOBALS['wp_last_request'] = null;
$GLOBALS['wp_redirect'] = null;

class WP_Error {
  private $code;
  private $message;
  public function __construct($code, $message) { $this->code = $code; $this->message = $message; }
  public function get_error_message() { return $this->message; }
}
function is_wp_error($v) { return $v instanceof WP_Error; }
function get_option($name, $default = false) { return array_key_exists($name, $GLOBALS['wp_options']) ? $GLOBALS['wp_options'][$name] : $default; }
function update_option($name, $value, $autoload = null) { $GLOBALS['wp_options'][$name] = $value; return true; }
function delete_option($name) { unset($GLOBALS['wp_options'][$name]); return true; }
function get_transient($name) { return array_key_exists($name, $GLOBALS['wp_transients']) ? $GLOBALS['wp_transients'][$name] : false; }
function set_transient($name, $value, $exp = 0) { $GLOBALS['wp_transients'][$name] = $value; return true; }
function delete_transient($name) { unset($GLOBALS['wp_transients'][$name]); return true; }
function wp_clear_scheduled_hook($hook) { return 0; }
function home_url() { return 'https://student-site.example'; }
function get_bloginfo($field) { return '6.7.1'; }
function wp_generate_uuid4() { return '11111111-2222-4333-8444-555555555555'; }
function wp_json_encode($data) { return json_encode($data); }
function wp_remote_post($url, $args) {
  $GLOBALS['wp_last_request'] = array('url' => $url, 'args' => $args);
  return $GLOBALS['wp_next_response'];
}
function wp_remote_retrieve_response_code($res) { return $res['code'] ?? 0; }
function wp_remote_retrieve_body($res) { return $res['body'] ?? ''; }

require_once ${JSON.stringify(licensePath)};
$cls = 'Taskdrip_COURSEBRIDGE_LEARNPRESSWOO_CONNECTOR_License_Client';

// 0. Offline Ed25519 verification works for valid signed keys and rejects tampered/expired/wrong-slug keys.
$offLife = $cls::verify_offline_key(${JSON.stringify(signedLifetimeKey)});
if (!is_array($offLife) || empty($offLife['valid']) || $offLife['cadence'] !== 'lifetime') {
  fwrite(STDERR, "Offline signed lifetime key failed verification\\n"); exit(1);
}
$offMonth = $cls::verify_offline_key(${JSON.stringify(signedMonthlyKey)});
if (!is_array($offMonth) || empty($offMonth['valid']) || empty($offMonth['expiresAt'])) {
  fwrite(STDERR, "Offline signed monthly key failed verification\\n"); exit(1);
}
$offExp = $cls::verify_offline_key(${JSON.stringify(signedExpiredKey)});
if (!is_array($offExp) || !empty($offExp['valid']) || ($offExp['status'] ?? '') !== 'expired') {
  fwrite(STDERR, "Expired signed key was not rejected\\n"); exit(1);
}
if ($cls::verify_offline_key(${JSON.stringify(signedWrongSlugKey)}) !== false) {
  fwrite(STDERR, "Wrong-slug signed key was not rejected\\n"); exit(1);
}
if ($cls::verify_offline_key(${JSON.stringify(signedLifetimeKey.slice(0, -2) + "AA")}) !== false) {
  fwrite(STDERR, "Tampered signed key was not rejected\\n"); exit(1);
}

// 1. Lifetime license activates and stays valid even after transient eviction and Taskdrip outage.
update_option('taskdrip_coursebridge_learnpresswoo_connector_license_key', 'TD-COURSEBR-LIFETIME123');
$GLOBALS['wp_next_response'] = array(
  'code' => 200,
  'body' => json_encode(array('valid' => true, 'status' => 'active', 'cadence' => 'lifetime', 'expiresAt' => null)),
);
$ok = $cls::refresh();
if (!$ok || !$cls::is_licensed()) { fwrite(STDERR, "Lifetime license failed to stay active\\n"); exit(1); }

// Simulate transient cache eviction + Taskdrip web app offline (HTTP 404 nginx page).
$GLOBALS['wp_transients'] = array();
$GLOBALS['wp_next_response'] = array('code' => 404, 'body' => '<html>404 Not Found</html>');
$still_ok = $cls::refresh();
if (!$still_ok || !$cls::is_licensed()) { fwrite(STDERR, "Lifetime license deactivated during 404 outage\\n"); exit(1); }

// Simulate network WP_Error outage.
$GLOBALS['wp_next_response'] = new WP_Error('http_request_failed', 'cURL error 28: Operation timed out');
$still_ok2 = $cls::refresh();
if (!$still_ok2 || !$cls::is_licensed()) { fwrite(STDERR, "Lifetime license deactivated during network timeout\\n"); exit(1); }

// Simulate plugin deactivation hook (e.g. ZIP upgrade / toggle) — license must remain persisted.
$cls::on_deactivate();
if (!$cls::is_licensed()) { fwrite(STDERR, "on_deactivate wiped persisted license\\n"); exit(1); }

// 2. Expiring license stays valid during outage while unexpired, and locks once expired.
$future = gmdate('c', time() + 86400 * 30);
$GLOBALS['wp_next_response'] = array(
  'code' => 200,
  'body' => json_encode(array('valid' => true, 'status' => 'active', 'cadence' => 'monthly', 'expiresAt' => $future)),
);
if (!$cls::refresh() || !$cls::is_licensed()) { fwrite(STDERR, "Monthly license failed to activate\\n"); exit(1); }
$GLOBALS['wp_transients'] = array();
$GLOBALS['wp_next_response'] = array('code' => 503, 'body' => 'Service Unavailable');
if (!$cls::refresh() || !$cls::is_licensed()) { fwrite(STDERR, "Monthly license deactivated during 503 outage\\n"); exit(1); }

// Explicit server revocation locks the plugin.
$GLOBALS['wp_next_response'] = array(
  'code' => 200,
  'body' => json_encode(array('valid' => false, 'status' => 'revoked')),
);
if ($cls::refresh() || $cls::is_licensed()) { fwrite(STDERR, "Revoked license stayed active\\n"); exit(1); }

echo "OK\\n";
`, "utf8");

    const out = execFileSync("php", [harnessPath], { encoding: "utf8" });
    assert.equal(out.trim(), "OK");
  } finally {
    if (prevSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = prevSecret;
    rmSync(tempDir, { recursive: true, force: true });
  }
});
