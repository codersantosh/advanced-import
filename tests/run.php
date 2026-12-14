<?php
/**
 * Dependency-free stub tests for Advanced Import.
 *
 * Static release-metadata and safety checks only (no WordPress needed).
 * Notices/warnings are promoted to failures, matching the family runner
 * convention.
 *
 * @package Advanced_Import
 */

error_reporting( E_ALL );
set_error_handler(
	static function ( $severity, $message, $file, $line ) {
		throw new ErrorException( $message, 0, $severity, $file, $line );
	}
);

$checks   = 0;
$failures = array();

function check( $condition, $label ) {
	global $checks, $failures;
	++$checks;
	if ( ! $condition ) {
		$failures[] = $label;
	}
}

$root      = dirname( __DIR__ );
$main      = (string) file_get_contents( $root . '/advanced-import.php' );
$readme    = (string) file_get_contents( $root . '/readme.txt' );
$package   = json_decode( (string) file_get_contents( $root . '/package.json' ), true );
$uninstall = (string) file_get_contents( $root . '/uninstall.php' );

// Version parity across header, constant, package.json, and Stable tag.
$header = '';
if ( preg_match( '/^ \* Version:\h+([0-9][0-9.]*)/m', $main, $m ) ) {
	$header = $m[1];
}
$constant = '';
if ( preg_match( "/define\\( 'ADVANCED_IMPORT_VERSION', '([^']+)' \\)/", $main, $m ) ) {
	$constant = $m[1];
}
$stable = '';
if ( preg_match( '/^Stable tag:\h*([0-9][0-9.]*)/m', $readme, $m ) ) {
	$stable = $m[1];
}
check( '2.0.2.1' === $header, "metadata: header 2.0.2.1 (got $header)" );
check( '2.0.2.1' === $constant, 'metadata: ADVANCED_IMPORT_VERSION matches header' );
check( '2.0.2.1' === $stable, 'metadata: Stable tag matches header' );
check( '2.0.2.1' === ( $package['version'] ?? '' ), 'metadata: package.json version matches' );
check( (bool) preg_match( '/^Tested up to:\h*7\.2$/m', $readme ), 'metadata: Tested up to 7.2' );

// Release files.
$required_build = array(
	'build/index.asset.php',
	'build/index.css',
	'build/index.js',
	'build/index-rtl.css',
);
foreach ( $required_build as $required_build_file ) {
	$required_build_path = $root . '/' . $required_build_file;
	check(
		file_exists( $required_build_path ) && filesize( $required_build_path ) > 0,
		'release: ' . $required_build_file . ' exists and is non-empty'
	);
}
check( file_exists( $root . '/LICENSE' ), 'release: canonical LICENSE exists' );
check( ! file_exists( $root . '/README.txt' ), 'release: no case-duplicate README.txt' );
check( file_exists( $root . '/uninstall.php' ), 'release: uninstall.php exists' );
check( false !== strpos( $uninstall, "defined( 'WP_UNINSTALL_PLUGIN' )" ), 'uninstall: WP_UNINSTALL_PLUGIN guard' );
check( false !== strpos( $uninstall, "delete_option( 'advanced_import_settings_options' )" ), 'uninstall: deletes own settings option' );
check( false !== strpos( $main, "defined( 'WPINC' )" ), 'main: direct-access guard present' );
check( file_exists( $root . '/.github/workflows/deploy.yml' ), 'release: deploy workflow exists' );
check( file_exists( $root . '/.github/workflows/tests.yml' ), 'release: tests workflow exists' );
check( file_exists( $root . '/.github/scripts/svn-sync.sh' ), 'release: svn-sync script exists' );

echo "\n$checks checks, " . count( $failures ) . " failures\n";
if ( $failures ) {
	echo "FAILED:\n - " . implode( "\n - ", $failures ) . "\n";
	exit( 1 );
}
echo "ALL TESTS PASSED\n";
