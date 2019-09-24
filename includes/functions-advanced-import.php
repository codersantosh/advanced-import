<?php
function advanced_import_allowed_html ( $input ) {
	$allowed_html = wp_kses_allowed_html('post');
	$output = wp_kses($input, $allowed_html );
	return $output;
}

function advanced_import_current_url () {
	global $pagenow;
	$current_url = $pagenow == 'tools.php'?admin_url( 'tools.php?page='.advanced_import_admin() ->page_slug ):admin_url( 'themes.php?page='.advanced_import_admin()->page_slug );
	return $current_url;
}