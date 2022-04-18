<?php
function advanced_import_allowed_html( $input ) {
	$allowed_html = wp_kses_allowed_html( 'post' );
	$output       = wp_kses( $input, $allowed_html );
	return $output;
}

function advanced_import_current_url() {
	global $pagenow;
	$current_url = $pagenow == 'tools.php' ? admin_url( 'tools.php?page=advanced-import-tool' ) : admin_url( 'themes.php?page=advanced-import' );
	return apply_filters( 'advanced_import_current_url', $current_url, $pagenow );
}

function advanced_import_get_current_theme_author() {
	$current_theme = wp_get_theme();
	return $current_theme->get( 'Author' );
}
function advanced_import_get_current_theme_slug() {
	$current_theme = wp_get_theme();
	return $current_theme->stylesheet;
}
function advanced_import_get_theme_screenshot() {
	$current_theme = wp_get_theme();
	return $current_theme->get_screenshot();
}
function advanced_import_get_theme_name() {
	$current_theme = wp_get_theme();
	return $current_theme->get( 'Name' );
}

function advanced_import_update_option( $option, $value = '' ) {
	$option = apply_filters( 'advanced_import_update_option_' . $option, $option, $value );
	$value  = apply_filters( 'advanced_import_update_value_' . $option, $value, $option );
	update_option( $option, $value );
}


/**
 *  Customize Default Options
 *
 * @param null
 * @return array $advanced_import_default_options
 *
 * @since Advanced 1.2.0
 */
function advanced_import_get_default_options() {
	$default_theme_options = array(
		'allow-tracking' => false,
	);

	return apply_filters( 'advanced_import_default_options', $default_theme_options );
}


/**
 * Get options
 *
 * @param null
 * @return mixed advanced_import_get_options
 *
 * @since Advanced 1.2.0
 */
function advanced_import_get_options( $key = '' ) {
	$g_options                       = get_option( 'advanced_import_settings_options' );
	$advanced_import_default_options = advanced_import_get_default_options();
	if ( ! empty( $key ) ) {
		if ( isset( $g_options[ $key ] ) ) {
			return $g_options[ $key ];
		}
		$value = isset( $advanced_import_default_options[ $key ] ) ? $advanced_import_default_options[ $key ] : '';
		if ( empty( $value ) ) {
			$advanced_import_od = advanced_import_get_default_options( true );
			$value              = isset( $advanced_import_od[ $key ] ) ? $advanced_import_od[ $key ] : '';
		}
		return $value;
	} else {
		if ( ! is_array( $g_options ) ) {
			$g_options = array();
		}
		return array_merge( $advanced_import_default_options, $g_options );
	}
}
