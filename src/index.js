import './index.scss';

(function ($) {
    /*.done(), .fail() and .always() instead of success(), error() and complete()*/
    let ai_document = $(document),
        _wpnonce,
        _wp_http_referer,
        ai_import_start = false,
        ai_loading_button = false,
        template_type,
        template_url;

    const aiGetUrlParameter = function (sParam) {
        let sPageURL = window.location.search.substring(1),
            sURLVariables = sPageURL.split('&'),
            sParameterName,
            i;

        for (i = 0; i < sURLVariables.length; i++) {
            sParameterName = sURLVariables[i].split('=');

            if (sParameterName[0] === sParam) {
                return sParameterName[1] === undefined ? true : decodeURIComponent(sParameterName[1]);
            }
        }
    };

    const aiToast = Swal.mixin(
        {
            position: 'bottom-end',
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false,
            toast: true,
        }
    );


    const aiDone = function (data) {
        if (typeof data === 'object' && data !== null && !data.success) {
            aiFail(data.data.message);
        }
        else {
            $('#ai-demo-popup').html(data);
            aiToast.fire(
                {
                    type: 'info',
                    html: $('#ai-demo-popup .ai-notification-title').html()
                }
            );
            aiToast.showLoading();
        }
    };
    const aiFail = function (msg = null, jqXHR = null, textStatus = null, errorThrown = null) {
        let message = advanced_import_object.text.failedImport.text;
        message += msg || jqXHR || textStatus || errorThrown ? "<br/>" + advanced_import_object.text.failedImport.code : '';
        message += msg ? msg : '';
        message += jqXHR ? jqXHR : '';
        message += textStatus ? textStatus : '';
        message += errorThrown ? errorThrown : '';

        aiToast.fire(
            {
                type: 'error',
                html: message
            }
        );
        aiProcessEnd();
    };
    const aiLetsStart = function (thisImportButton = false) {
        aiToast.fire(
            {
                type: 'info',
                html: $('.ai-notification-title').html()
            }
        );
        aiToast.showLoading();

        ai_import_start = true;
        aiButtonStart(thisImportButton);
    };

    const aiProcessEnd = function () {
        ai_import_start = false;
        aiButtonEnd();
    };

    /*loading button*/
    const aiButtonStart = function (button) {
        if (!button) {
            return false;
        }
        if (ai_loading_button) {
            return false;
        }
        ai_loading_button = button;

        ai_loading_button.append('<span class="ai-update dashicons dashicons-update"></span>');
        ai_loading_button.attr('disabled', true);
        ai_loading_button.closest('.ai-item').addClass('ai-action-importing');
    };
    const aiButtonEnd = function () {
        if (!ai_loading_button) {
            return false;
        }
        ai_loading_button.children('.ai-update').remove();
        ai_loading_button.attr('disabled', false);
        ai_loading_button.closest('.ai-item').removeClass('ai-action-importing');
        ai_loading_button = false;
    };

    /*import zip*/
    function template_url_import(this_form) {
        if (window.FormData === undefined) {
            return true;
        }

        let fd = new FormData(),
            file = this_form.find('#ai-upload-zip-archive'),
            ai_empty_file = $('#ai-empty-file');

        if (!file.val()) {
            ai_empty_file.show();
            aiFail(ai_empty_file.html());
            return false;
        } else {
            ai_empty_file.hide();
        }

        /*Now you are here, lets start*/
        aiLetsStart();

        /*Actual Start*/
        let individual_file = file[0].files[0];

        _wpnonce = this_form.find('input[name=_wpnonce]');
        _wp_http_referer = this_form.find('input[name=_wp_http_referer]');

        fd.append("ai-upload-zip-archive", individual_file);
        fd.append('action', 'advanced_import_ajax_setup');
        fd.append('_wpnonce', _wpnonce.val());
        fd.append('_wp_http_referer', _wp_http_referer.val());

        file.val('');
        $.ajax(
            {
                type: 'POST',
                url: advanced_import_object.ajaxurl,
                data: fd,
                cache: false,
                contentType: false,
                processData: false,
            }
        ).done(
            function (data) {
                if (typeof data !== 'object') {
                    data = JSON.parse(data);
                }
                if (!data.success) {
                    aiFail(data.data.message);
                    return false
                }
                contentScreen();
                return false;

            }
        ).fail(
            function (jqXHR, textStatus, errorThrown) {
                aiFail('', jqXHR, textStatus, errorThrown);
                return false;
            }
        );
        return false;
    }

    /*Content Screen*/
    function contentScreen() {
        $.ajax(
            {
                type: 'POST',
                url: advanced_import_object.ajaxurl,
                data: {
                    action: 'content_screen',
                    _wpnonce: _wpnonce.val(),
                    _wp_http_referer: _wp_http_referer.val(),
                    template_url: template_url,
                    template_type: template_type,
                },
            }
        ).done(
            function (data) {
                if (typeof data === 'object' && data !== null && !data.success) {
                    aiFail(data.data.errorMessage ? data.data.errorMessage : data.data.message);
                }
                else {
                    aiDone(data);
                    let content_process = new Advanced_Import_Content_Process();
                    content_process.init();
                }
            }
        ).fail(
            function (jqXHR, textStatus, errorThrown) {
                aiFail('', jqXHR, textStatus, errorThrown);
                return false
            }
        );
        return false;
    }

    /*Install and activate single plugin*/
    function installActivateSinglePlugin(thisPlugin) {
        if ('ai-no-recommended-plugins' === thisPlugin.attr('id')) {
            contentScreen();
            return false;
        }
        $.ajax(
            {
                type: 'POST',
                url: advanced_import_object.ajaxurl,
                data: {
                    action: 'install_plugin',
                    _wpnonce: _wpnonce.val(),
                    _wp_http_referer: _wp_http_referer.val(),
                    name: thisPlugin.data('name'),
                    slug: thisPlugin.data('slug'),
                    plugin: thisPlugin.data('slug') + '/' + thisPlugin.data('main_file'),
                    source: thisPlugin.data('source'),
                },
            }
        ).done(
            function (data) {
                if (typeof data === 'object' && typeof data.success !== 'undefined') {
                    if (!data.success) {
                        let errorMsg = '';
                        if (data.data.errorMessage) {
                            errorMsg = data.data.errorMessage + "<br/>";
                            errorMsg += advanced_import_object.text.failedImport.pluginError + "<br/>";
                            if (data.data.plugin) {
                                errorMsg += advanced_import_object.text.failedImport.plugin + data.data.plugin + "<br/>";
                            }
                            if (data.data.slug) {
                                errorMsg += advanced_import_object.text.failedImport.slug + data.data.slug + "<br/>";
                            }
                        }
                        aiFail(errorMsg ? errorMsg : data.data.message);
                    }
                    else {
                        thisPlugin.attr('data-completed', 1);
                        if (thisPlugin.next('li').length) {
                            setTimeout(() => installActivateSinglePlugin(thisPlugin.next('li')), 1000);
                        } else {
                            contentScreen();
                            return false;
                        }
                    }

                } else {
                    setTimeout(installActivateSinglePlugin(thisPlugin), 1000);
                }

            }
        ).fail(
            function (jqXHR, textStatus, errorThrown) {
                aiFail('', jqXHR, textStatus, errorThrown);
                return false;
            }
        );
        return false;
    }

    /*Plugin Screen*/
    function pluginScreen(thisImportButton) {
        let recommendedPlugins = thisImportButton.data('plugins');

        /*Load Plugin Screen on Success*/
        $.ajax(
            {
                type: 'POST',
                url: advanced_import_object.ajaxurl,
                data: {
                    action: 'plugin_screen',
                    _wpnonce: _wpnonce.val(),
                    _wp_http_referer: _wp_http_referer.val(),
                    recommendedPlugins: recommendedPlugins,
                },
            }
        ).done(
            function (data) {

                aiDone(data);
                aiToast.showLoading();

                let recommendedPluginslist = $('#ai-demo-popup .ai-plugins-wrap');
                recommendedPluginslist.find('li').each(
                    function () {
                        let thisPlugin = $(this);
                        installActivateSinglePlugin(thisPlugin);
                        return false;
                    }
                );
            }
        ).fail(
            function (jqXHR, textStatus, errorThrown) {
                aiFail('', jqXHR, textStatus, errorThrown);
                return false
            }
        );
        return false;
    }

    /*Install and activate theme*/
    function installActivateTheme(thisImportButton, requiredTheme) {
        if (!requiredTheme) {
            pluginScreen(thisImportButton);
            return false;
        }
        $.ajax(
            {
                type: 'POST',
                url: advanced_import_object.ajaxurl,
                data: {
                    action: 'install_theme',
                    _wpnonce: _wpnonce.val(),
                    _wp_http_referer: _wp_http_referer.val(),
                    themeInfo: requiredTheme,
                },
            }
        ).done(
            function (data) {
                if (!data.success) {
                    let errorMsg = '';
                    if (data.data.errorMessage) {
                        errorMsg = data.data.errorMessage;
                    }
                    aiFail(errorMsg ? errorMsg : data.data.message);
                }
                else {
                    aiDone(data.data.message);
                    aiToast.showLoading();
                    pluginScreen(thisImportButton)
                }
                return false;
            }
        ).fail(
            function (jqXHR, textStatus, errorThrown) {
                aiFail('', jqXHR, textStatus, errorThrown);
                return false;
            }
        );
        return false;
    }
    /*Theme Process*/
    function themeScreen(thisImportButton, requiredTheme) {
        if (!requiredTheme) {
            pluginScreen(thisImportButton);
            return false;
        }
        /*Load Theme Screen on Success*/
        $.ajax(
            {
                type: 'POST',
                url: advanced_import_object.ajaxurl,
                data: {
                    action: 'theme_screen',
                    _wpnonce: _wpnonce.val(),
                    _wp_http_referer: _wp_http_referer.val(),
                    themeInfo: requiredTheme,
                },
            }
        ).done(
            function (data) {
                aiDone(data);
                aiToast.showLoading();
                installActivateTheme(thisImportButton, requiredTheme)
            }
        ).fail(
            function (jqXHR, textStatus, errorThrown) {
                aiFail('', jqXHR, textStatus, errorThrown);
                return false
            }
        );
        return false;
    }

    /*import demo from Demo List*/
    function demoImportFromList(thisImportButton, requiredTheme) {
        let this_list = thisImportButton.closest('.ai-item');

        template_type = this_list.data('template_type');
        template_url = this_list.data('template_url');

        _wpnonce = this_list.find('input[name=_wpnonce]');
        _wp_http_referer = this_list.find('input[name=_wp_http_referer]');

        if (requiredTheme || template_type === 'array') {
            themeScreen(thisImportButton, requiredTheme);
            return false;
        }

        $.ajax(
            {
                type: 'POST',
                url: advanced_import_object.ajaxurl,
                data: {
                    action: 'demo_download_and_unzip',
                    _wpnonce: _wpnonce.val(),
                    _wp_http_referer: _wp_http_referer.val(),
                    demo_file: template_url,
                    demo_file_type: template_type,
                },
            }
        ).done(
            function (data) {
                if (!data.success) {
                    aiFail(data.data.errorMessage ? data.data.errorMessage : data.data.message);
                    return false;
                }
                pluginScreen(thisImportButton);
                return false;
            }
        ).fail(
            function (jqXHR, textStatus, errorThrown) {
                aiFail('', jqXHR, textStatus, errorThrown);
                return false;
            }
        );
        return false;
    }

    /*content import*/
    function Advanced_Import_Content_Process() {

        let completed_content = 0,/*holder number of content process completed*/
            current_content_slug = '',/*holder current processing content slug*/
            current_content_li,/*holder js object current content list*/
            current_content_hash = '',/*holder current content hash*/
            complete;/*holder for complete callback*/

        function ajax_callback(response) {

            if (typeof response === 'object' && typeof response.message !== 'undefined') {

                /*response message for current list*/
                current_content_li.find('span').text(response.message);
                if (typeof response.url !== 'undefined') {
                    // we have an ajax url action to perform.
                    if (response.hash === current_content_hash) {
                        current_content_li.find('span').text(advanced_import_object.text.failed);
                        find_next();
                    } else {
                        current_content_hash = response.hash;
                        $.ajax(
                            {
                                type: 'POST',
                                url: response.url,
                                data: response,
                            }
                        ).done(
                            ajax_callback
                        ).fail(
                            ajax_callback
                        );
                    }
                } else if (typeof response.done !== 'undefined') {
                    /*finished processing this CONTENT, move onto next*/
                    find_next();
                } else {
                    /*error processing this content*/
                    find_next();
                }
            } else {
                if (typeof response === 'object' && response !== null && !response.success) {
                    aiFail(response.data.errorMessage ? response.data.errorMessage : response.data.message);
                }
                else {
                    /*error - try again with next content*/
                    current_content_li.find('span').text(advanced_import_object.text.error);
                    find_next();
                }

            }
        }

        function process_current_content() {
            /*if current_content_slug is set process it */
            if (current_content_slug) {
                let checkbox = current_content_li.find('input:checkbox');
                /*Process this if checked*/
                if (checkbox.is(':checked')) {
                    /*query our ajax handler import_content and callback ajax_content
                    on response proceed the next one.*/
                    $.ajax(
                        {
                            type: 'POST',
                            url: advanced_import_object.ajaxurl,
                            data: {
                                action: 'import_content',
                                _wpnonce: advanced_import_object.wpnonce,
                                content: current_content_slug,
                                template_url: template_url,
                                template_type: template_type,
                            }
                        }
                    ).done(
                        ajax_callback
                    ).fail(
                        ajax_callback
                    );
                } else {
                    current_content_li.find('span').text(advanced_import_object.text.skip);
                    setTimeout(find_next, 300);
                }
            }
        }
        function find_next() {
            /*if current_content_li is set
            * if not has data done item increase completed_plugin and add done item
            * remove spinner to this list*/
            if (current_content_li) {
                if (!current_content_li.data('done-item')) {
                    completed_content++;
                    current_content_li.attr('data-done-item', 1);
                }
                current_content_li.find('.spinner').remove();
            }
            let do_next = false,
                content_list = $('tr.ai-available-content');

            content_list.each(
                function () {
                    let this_content = $(this);

                    /*if current_content_slug is empty or has do_next then process_current_content */
                    if (current_content_slug === '' || do_next) {
                        current_content_slug = this_content.data('content');
                        current_content_li = this_content;
                        process_current_content();
                        do_next = false;
                    } else if (this_content.data('content') === current_content_slug) {
                        do_next = true;
                    }
                }
            );
            if (completed_content >= content_list.length) {
                /*finished all*/
                complete();
            }
        }

        return {
            init: function () {
                let advanced_import_pages = $('.ai-pages');
                advanced_import_pages.addClass('installing');
                advanced_import_pages.find('input').prop("disabled", true);
                complete = function () {
                    $.ajax(
                        {
                            type: 'POST',
                            url: advanced_import_object.ajaxurl,
                            data: {
                                action: 'complete_screen',
                                _wpnonce: advanced_import_object.wpnonce,
                            },
                        }
                    ).done(
                        function (data) {
                            $('#ai-demo-popup').html(data);
                            Swal.fire(
                                {
                                    title: 'Success',
                                    html: $('#ai-demo-popup .ai-notification-title').html(),
                                    type: 'success',
                                    allowOutsideClick: false,
                                    showCancelButton: true,
                                    confirmButtonColor: '#3085d6',
                                    cancelButtonColor: '#d33',
                                    confirmButtonText: advanced_import_object.text.successImport.confirmButtonText,
                                    cancelButtonText: advanced_import_object.text.successImport.cancelButtonText
                                }
                            ).then(
                                (result) => {
                                    if (result.value) {
                                        window.open(
                                            $('#ai-demo-popup .ai-actions-buttons a').attr('href'),
                                            '_blank' // <- This is what makes it open in a new window.
                                        );
                                    }
                                }
                            );
                            aiProcessEnd();
                            return false;
                        }
                    ).fail(
                        function (jqXHR, textStatus, errorThrown) {
                            console.log(jqXHR + " :: " + textStatus + " :: " + errorThrown);
                        }
                    );
                    return false;
                };
                find_next();
            }
        }
    }

    function init() {

        /*upload demo*/
        ai_document.on(
            'submit',
            '#ai-upload-zip-form',
            function (e) {
                e.preventDefault();
                if (ai_import_start) {
                    return false;
                }
                let this_form = $(this);
                template_url_import(this_form);
            }
        );

        /*demo list import upload demo*/
        ai_document.on(
            'click',
            '.ai-item .ai-demo-import',
            function (e) {

                e.preventDefault();
                if (ai_import_start) {
                    return false;
                }
                let thisImportButton = $(this),
                    recommendedPlugins = $(this).data('plugins'),
                    requiredTheme = $(this).data('theme'),
                    plugin_info = '',
                    info_html = advanced_import_object.text.confirmImport.html;

                if (requiredTheme) {
                    info_html = info_html.replace("ai_replace_theme", ' ' + requiredTheme.title);
                }
                else {
                    info_html = info_html.replace(/<li class="ai-theme-info">.*?<\/li>/, '');
                }

                if (recommendedPlugins) {
                    recommendedPlugins.forEach(function (rPlugin, rIndex) {
                        if (rPlugin.name) {
                            plugin_info += ' ' + rPlugin.name;
                            if (rIndex < (recommendedPlugins.length - 1)) {
                                plugin_info += ',';
                            }
                        }
                    })
                    info_html = info_html.replace("ai_replace_plugins", plugin_info);
                }
                else {
                    info_html = info_html.replace("ai_replace_plugins", advanced_import_object.text.confirmImport.no_plugins);
                }

                Swal.fire(
                    {
                        title: advanced_import_object.text.confirmImport.title,
                        html: info_html,
                        width: '64rem',
                        customClass: {
                            content: 'ai-confirm-import-content',
                        },
                        allowOutsideClick: false,
                        showCancelButton: true,
                        confirmButtonColor: '#3085d6',
                        cancelButtonColor: '#d33',
                        confirmButtonText: advanced_import_object.text.confirmImport.confirmButtonText,
                        cancelButtonText: advanced_import_object.text.confirmImport.cancelButtonText
                    }
                ).then(
                    (result) => {
                        if (result.value) {
                            aiLetsStart(thisImportButton);
                            demoImportFromList(thisImportButton, requiredTheme);
                        }
                    }
                )
            }
        );

        /*Confirm WordPress reset*/
        ai_document.on(
            'click',
            '.ai-wp-reset',
            function (e) {
                e.preventDefault();
                let $this = $(this);
                Swal.fire(
                    {
                        title: advanced_import_object.text.confirmReset.title,
                        text: advanced_import_object.text.confirmReset.text,
                        type: 'warning',
                        allowOutsideClick: false,
                        showCancelButton: true,
                        confirmButtonColor: '#3085d6',
                        cancelButtonColor: '#d33',
                        confirmButtonText: advanced_import_object.text.confirmReset.confirmButtonText,
                        cancelButtonText: advanced_import_object.text.confirmReset.cancelButtonText
                    }
                ).then(
                    (result) => {
                        if (result.value) {
                            $.ajax(
                                {
                                    type: 'POST',
                                    url: advanced_import_object.ajaxurl,
                                    data: {
                                        action: 'advanced_import_before_reset',
                                        _wpnonce: $this.siblings('input[name=advanced-import-reset]').val(),
                                        _wp_http_referer: $this.siblings('input[name=_wp_http_referer]').val(),
                                    },
                                    beforeSend: function (xhr) {

                                        aiToast.fire(
                                            {
                                                type: 'info',
                                                html: advanced_import_object.text.confirmReset.resetting
                                            }
                                        );
                                        aiToast.showLoading();
                                    },
                                }
                            ).done(
                                function (data) {
                                    if (!data.success) {
                                        aiFail(data.data.message);
                                        return false
                                    } else {
                                        window.location.href = $('.ai-wp-reset').attr('href');
                                    }
                                }
                            ).fail(
                                function (jqXHR, textStatus, errorThrown) {
                                    aiFail('', jqXHR, textStatus, errorThrown);
                                }
                            );
                        }
                    }
                )
            }
        );

        /*Form Show*/
        ai_document.on(
            'click',
            '.ai-filter-tabs li',
            function (e) {
                e.preventDefault();
                if (ai_import_start) {
                    return false;
                }
                if ($(this).hasClass('ai-form-file-import')) {
                    $('.ai-filter-content').addClass('hidden');
                    $('.ai-form').removeClass('hidden');
                } else {
                    $('.ai-form').addClass('hidden');
                    $('.ai-filter-content').removeClass('hidden');
                }
            }
        );

        /*Filter*/
        /*https://codepen.io/desandro/pen/WyOZjx*/

        // store filter for each group
        let buttonFilters = {},
            buttonFilter,
            qsRegex;// quick search regex

        // init Isotope
        setTimeout(
            function () {

                let $grid = $('.ai-filter-content-wrapper').isotope(
                    {
                        itemSelector: '.ai-item',
                        filter: function () {
                            let $this = $(this),
                                searchResult = qsRegex ? $this.text().match(qsRegex) : true,
                                buttonResult = buttonFilter ? $this.is(buttonFilter) : true;

                            return searchResult && buttonResult;
                        },
                    }
                );
                // layout Isotope after each image loads
                $grid.imagesLoaded().progress(
                    function () {
                        $grid.isotope('layout');
                    }
                );
                function updateFilterCounts() {
                    // get filtered item elements
                    let itemElems = $grid.isotope('getFilteredItemElements');
                    let $itemElems = $(itemElems);
                    $('.ai-filter-btn').each(
                        function (i, button) {
                            let $button = $(button);
                            let filterValue = $button.attr('data-filter');
                            if (!filterValue) {
                                // do not update 'any' buttons
                                return;
                            }
                            let count = $itemElems.filter(filterValue).length;
                            $button.find('.ai-count').text(count);
                        }
                    );
                }
                updateFilterCounts();
                $('.ai-filter-group').on(
                    'click',
                    '.ai-filter-btn',
                    function () {
                        let $this = $(this),
                            $buttonGroup = $this.parents('.ai-filter-group'),
                            filterGroup = $buttonGroup.attr('data-filter-group');

                        $this.siblings().removeClass('ai-filter-btn-active');
                        $this.addClass('ai-filter-btn-active');



                        // set filter for group
                        buttonFilters[filterGroup] = $this.attr('data-filter');
                        // combine filters
                        buttonFilter = concatValues(buttonFilters);
                        // Isotope arrange
                        setTimeout(
                            function () {
                                $grid.isotope();
                                if ($this.hasClass('ai-fp-filter') || $this.hasClass('ai-type-filter')) {
                                    updateFilterCounts();
                                }
                            },
                            300
                        );

                    }
                );

                // use value of search field to filter
                let $quicksearch = $('.ai-search-filter').keyup(
                    debounce(
                        function () {
                            qsRegex = new RegExp($quicksearch.val(), 'gi');
                            $grid.isotope();
                            updateFilterCounts();
                        }
                    )
                );

                // flatten object by concatting values
                function concatValues(obj) {
                    let value = '';
                    for (let prop in obj) {
                        value += obj[prop];
                    }
                    return value;
                }

                // debounce so filtering doesn't happen every millisecond
                function debounce(fn, threshold) {
                    let timeout;
                    threshold = threshold || 100;
                    return function debounced() {
                        clearTimeout(timeout);
                        let args = arguments,
                            _this = this;
                        function delayed() {
                            fn.apply(_this, args);
                        }
                        timeout = setTimeout(delayed, threshold);
                    };
                }
            },
            1
        );

        const aiResetSuccess = function () {
            let reset = aiGetUrlParameter('reset'),
                from = aiGetUrlParameter('from');

            if (reset === 'true' && from === 'ai-reset-wp') {
                Swal.fire(
                    {
                        title: advanced_import_object.text.resetSuccess.title,
                        type: 'success',
                        allowOutsideClick: false,
                        confirmButtonColor: '#3085d6',
                        cancelButtonColor: '#d33',
                        confirmButtonText: advanced_import_object.text.resetSuccess.confirmButtonText,
                    }
                );
            }

        };
        aiResetSuccess();
    }
    ai_document.ready(init);

    /*remove reset from URL*/
    setTimeout(function () {
        let key = 'reset',
            url = window.location.href,
            reExp = new RegExp("[\?|\&]" + key + "=[0-9a-zA-Z\_\+\-\|\.\,\;]*");

        if (reExp.test(url)) {
            let t_data_url = new URL(location);
            t_data_url.searchParams.delete('reset');
            t_data_url.searchParams.delete('from');

            history.replaceState(null, null, t_data_url);
        }
    }, 1500);
})(jQuery);
