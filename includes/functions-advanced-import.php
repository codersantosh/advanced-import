<?php
function advanced_import_allowed_html ( $input ) {
	$allowed_html = wp_kses_allowed_html('post');
	$output = wp_kses($input, $allowed_html );
	return $output;
}