# frozen_string_literal: true

require "erb"

module Reicon
  module Rails
    module Helper
      SVG_DIR = File.expand_path("svg", __dir__).freeze
      CACHE_MUTEX = Mutex.new
      SVG_CACHE = {}

      VALID_ATTR_NAME = /\A[a-zA-Z_:][a-zA-Z0-9_.:-]*\z/.freeze

      def reicon(name, weight: :outline, size: 24, color: nil, stroke_width: nil, **attrs)
        raw_name = name.to_s
        if raw_name.include?("..") || raw_name.include?("/") || raw_name.include?("\\") || raw_name.include?("\0")
          return mark_html_safe("")
        end

        safe_name = raw_name.gsub(/[^a-zA-Z0-9\-]/, "")
        return mark_html_safe("") if safe_name.empty?

        is_filled = weight.to_s.downcase == "filled"
        svg = if is_filled
                load_svg("#{safe_name}-filled.svg") || load_svg("#{safe_name}.svg")
              else
                load_svg("#{safe_name}.svg")
              end

        return mark_html_safe("") unless svg

        merged_attrs = build_attributes(size: size, color: color, stroke_width: stroke_width, attrs: attrs)
        attr_string = merged_attrs.map do |_k, (attr_name, value)|
          "#{attr_name}=\"#{ERB::Util.html_escape(value)}\""
        end.join(" ")

        body = svg
        if !stroke_width.nil? && !stroke_width.to_s.strip.empty?
          escaped_sw = ERB::Util.html_escape(stroke_width.to_s.strip)
          body = body.gsub(/stroke-width="[^"]*"/) { "stroke-width=\"#{escaped_sw}\"" }
        end

        rendered = body.sub(/\A<svg\b[^>]*>/i) { "<svg #{attr_string}>" }
        mark_html_safe(rendered)
      end

      private

      def load_svg(filename)
        CACHE_MUTEX.synchronize do
          cached = SVG_CACHE[filename]
          return cached if cached
        end

        base_dir = File.expand_path(SVG_DIR)
        candidate = File.expand_path(filename, base_dir)
        return nil unless candidate.start_with?("#{base_dir}#{File::SEPARATOR}") && File.file?(candidate)

        real_base = File.realpath(base_dir)
        real_candidate = File.realpath(candidate)
        return nil unless real_candidate.start_with?("#{real_base}#{File::SEPARATOR}")

        content = File.read(real_candidate, encoding: "UTF-8").strip.freeze
        CACHE_MUTEX.synchronize do
          SVG_CACHE[filename] = content
        end
        content
      end

      def build_attributes(size:, color:, stroke_width:, attrs:)
        result = {}
        set_attr(result, "xmlns", "http://www.w3.org/2000/svg")
        set_attr(result, "viewBox", "0 0 24 24")
        set_attr(result, "fill", "none")
        set_attr(result, "width", size.to_s)
        set_attr(result, "height", size.to_s)
        set_attr(result, "class", "reicon")
        set_attr(result, "aria-hidden", "true")

        custom_class = ""
        custom_style = ""

        attrs.each do |raw_key, raw_val|
          next if raw_val.nil?

          key = raw_key.to_s
          if (key == "data" || key == "aria") && raw_val.is_a?(Hash)
            raw_val.each do |nested_key, nested_val|
              next if nested_val.nil?

              attr_name = "#{key}-#{nested_key.to_s.tr('_', '-')}"
              next unless VALID_ATTR_NAME.match?(attr_name)

              set_attr(result, attr_name, nested_val.to_s)
            end
            next
          end

          down_key = key.downcase
          if down_key == "class"
            custom_class = normalize_class(raw_val)
          elsif down_key == "style"
            custom_style = raw_val.to_s.strip
          else
            next unless VALID_ATTR_NAME.match?(key)
            next if raw_val == false && down_key != "aria-hidden"

            set_attr(result, key, raw_val.to_s)
          end
        end

        merged_class = custom_class.empty? ? "reicon" : "reicon #{custom_class}"
        set_attr(result, "class", merged_class)

        safe_color = color.nil? ? "" : color.to_s.gsub(/[;"'\r\n<>]/, "").strip
        if !safe_color.empty?
          merged_style = custom_style.empty? ? "color:#{safe_color};" : "color:#{safe_color};#{custom_style}"
          set_attr(result, "style", merged_style)
        elsif !custom_style.empty?
          set_attr(result, "style", custom_style)
        end

        if !stroke_width.nil? && !stroke_width.to_s.strip.empty?
          set_attr(result, "stroke-width", stroke_width.to_s.strip)
        end

        result
      end

      def set_attr(hash, name, value)
        key = name.downcase
        canonical = hash.key?(key) ? hash[key][0] : name
        hash[key] = [canonical, value]
      end

      def normalize_class(value)
        case value
        when Array
          value.flatten.compact.map { |v| v.to_s.strip }.reject(&:empty?).join(" ")
        else
          value.to_s.strip
        end
      end

      def mark_html_safe(str)
        str.respond_to?(:html_safe) ? str.html_safe : str
      end
    end
  end
end
