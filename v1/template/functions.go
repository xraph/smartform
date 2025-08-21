package template

import (
	"errors"
	"fmt"
	"math"
	"math/rand/v2"
	"reflect"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
)

// RegisterStandardFunctions registers all standard functions with the registry
func (vr *VariableRegistry) RegisterStandardFunctions() {
	// Logical functions
	vr.RegisterFunction("if", funcIf)
	vr.RegisterFunction("eq", funcEquals)
	vr.RegisterFunction("ne", funcNotEquals)
	vr.RegisterFunction("gt", funcGreaterThan)
	vr.RegisterFunction("lt", funcLessThan)
	vr.RegisterFunction("gte", funcGreaterThanOrEqual)
	vr.RegisterFunction("lte", funcLessThanOrEqual)
	vr.RegisterFunction("format", funcFormat)

	// Math functions
	vr.RegisterFunction("add", funcAdd)
	vr.RegisterFunction("subtract", funcSubtract)
	vr.RegisterFunction("multiply", funcMultiply)
	vr.RegisterFunction("divide", funcDivide)
	vr.RegisterFunction("mod", funcModulo)
	vr.RegisterFunction("round", funcRound)
	vr.RegisterFunction("abs", funcAbs)
	vr.RegisterFunction("ceil", funcCeil)
	vr.RegisterFunction("floor", funcFloor)
	vr.RegisterFunction("pow", funcPow)
	vr.RegisterFunction("sqrt", funcSqrt)
	vr.RegisterFunction("random", funcRandom)

	// String functions
	vr.RegisterFunction("concat", funcConcat)
	vr.RegisterFunction("length", funcLength)
	vr.RegisterFunction("substring", funcSubstring)
	vr.RegisterFunction("toLower", funcToLower)
	vr.RegisterFunction("toUpper", funcToUpper)
	vr.RegisterFunction("trim", funcTrim)
	vr.RegisterFunction("split", funcSplit)
	vr.RegisterFunction("replace", funcReplace)
	vr.RegisterFunction("replaceAll", funcReplaceAll)
	vr.RegisterFunction("indexOf", funcIndexOf)
	vr.RegisterFunction("lastIndexOf", funcLastIndexOf)
	vr.RegisterFunction("startsWith", funcStartsWith)
	vr.RegisterFunction("endsWith", funcEndsWith)
	vr.RegisterFunction("padStart", funcPadStart)
	vr.RegisterFunction("padEnd", funcPadEnd)
	vr.RegisterFunction("repeat", funcRepeat)

	// Array functions
	vr.RegisterFunction("join", funcJoin)
	vr.RegisterFunction("first", funcFirst)
	vr.RegisterFunction("last", funcLast)
	vr.RegisterFunction("count", funcCount)
	vr.RegisterFunction("slice", funcSlice)
	vr.RegisterFunction("reverse", funcReverse)
	vr.RegisterFunction("sort", funcSort)
	vr.RegisterFunction("contains", funcContains)
	vr.RegisterFunction("arrayIndexOf", funcArrayIndexOf)
	vr.RegisterFunction("unique", funcUnique)
	vr.RegisterFunction("flatten", funcFlatten)
	vr.RegisterFunction("max", funcMax)
	vr.RegisterFunction("min", funcMin)
	vr.RegisterFunction("sum", funcSum)
	vr.RegisterFunction("average", funcAverage)

	// Object functions
	vr.RegisterFunction("keys", funcKeys)
	vr.RegisterFunction("values", funcValues)
	vr.RegisterFunction("entries", funcEntries)
	vr.RegisterFunction("hasProperty", funcHasProperty)
	vr.RegisterFunction("get", funcGet)
	vr.RegisterFunction("merge", funcMerge)

	// Type conversion
	vr.RegisterFunction("toString", funcToString)
	vr.RegisterFunction("toNumber", funcToNumber)
	vr.RegisterFunction("toBool", funcToBool)

	// Null handling
	vr.RegisterFunction("default", funcDefault)
	vr.RegisterFunction("coalesce", funcCoalesce)

	// Date functions
	vr.RegisterFunction("now", funcNow)
	vr.RegisterFunction("formatDate", funcFormatDate)
	vr.RegisterFunction("addDays", funcAddDays)
	vr.RegisterFunction("parseDate", funcParseDate)
	vr.RegisterFunction("addMonths", funcAddMonths)
	vr.RegisterFunction("addYears", funcAddYears)
	vr.RegisterFunction("diffDays", funcDiffDays)
	vr.RegisterFunction("startOfDay", funcStartOfDay)
	vr.RegisterFunction("endOfDay", funcEndOfDay)
	vr.RegisterFunction("isAfter", funcIsAfter)
	vr.RegisterFunction("isBefore", funcIsBefore)

	// Logical operators
	vr.RegisterFunction("and", funcAnd)
	vr.RegisterFunction("or", funcOr)

	// Utility functions
	vr.RegisterFunction("isEmpty", funcIsEmpty)
	vr.RegisterFunction("isNull", funcIsNull)
	vr.RegisterFunction("isUndefined", funcIsUndefined)
	vr.RegisterFunction("typeOf", funcTypeOf)

	// String matching functions
	vr.RegisterFunction("matches", funcMatches)
	vr.RegisterFunction("extract", funcExtract)
}

func funcAdd(args []interface{}) (interface{}, error) {
	if len(args) < 2 {
		return nil, errors.New("add requires at least 2 arguments")
	}

	// Convert arguments to numbers
	result := 0.0
	for _, arg := range args {
		num, err := toNumber(arg) // Uses the updated toNumber
		if err != nil {
			return nil, err
		}
		result += num
	}

	return result, nil
}

func funcSubtract(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("subtract requires exactly 2 arguments")
	}

	a, err := toNumber(args[0]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	b, err := toNumber(args[1]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	return a - b, nil
}

func funcMultiply(args []interface{}) (interface{}, error) {
	if len(args) < 2 {
		return nil, errors.New("multiply requires at least 2 arguments")
	}

	result := 1.0
	for _, arg := range args {
		num, err := toNumber(arg) // Uses the updated toNumber
		if err != nil {
			return nil, err
		}
		result *= num
	}

	return result, nil
}

func funcDivide(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("divide requires exactly 2 arguments")
	}

	a, err := toNumber(args[0]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	b, err := toNumber(args[1]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	if b == 0 {
		return nil, errors.New("division by zero")
	}

	return a / b, nil
}

func funcModulo(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("mod requires exactly 2 arguments")
	}

	a, err := toNumber(args[0]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	b, err := toNumber(args[1]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	if b == 0 {
		return nil, errors.New("modulo by zero")
	}

	return math.Mod(a, b), nil
}

func funcRound(args []interface{}) (interface{}, error) {
	if len(args) < 1 || len(args) > 2 {
		return nil, errors.New("round requires 1 or 2 arguments")
	}

	num, err := toNumber(args[0]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	decimals := 0
	if len(args) == 2 {
		d, err := toNumber(args[1]) // Uses the updated toNumber
		if err != nil {
			return nil, err
		}
		decimals = int(d)
	}

	shift := math.Pow(10, float64(decimals))
	return math.Round(num*shift) / shift, nil
}

func funcConcat(args []interface{}) (interface{}, error) {
	if len(args) < 1 {
		return "", nil
	}

	var sb strings.Builder
	for _, arg := range args {
		sb.WriteString(fmt.Sprintf("%v", arg))
	}

	return sb.String(), nil
}

func funcLength(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("length requires exactly 1 argument")
	}

	switch v := args[0].(type) {
	case string:
		return len(v), nil
	case []interface{}:
		return len(v), nil
	case map[string]interface{}:
		return len(v), nil
	default:
		return nil, errors.New("cannot get length of this type")
	}
}

func funcSubstring(args []interface{}) (interface{}, error) {
	if len(args) < 2 || len(args) > 3 {
		return nil, errors.New("substring requires 2 or 3 arguments")
	}

	str, ok := args[0].(string)
	if !ok {
		str = fmt.Sprintf("%v", args[0])
	}

	start, err := toNumber(args[1]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	startIndex := int(start)
	if startIndex < 0 {
		startIndex = 0
	}

	if len(args) == 2 {
		// Only start index provided
		if startIndex >= len(str) {
			return "", nil
		}
		return str[startIndex:], nil
	}

	// Both start and end provided
	end, err := toNumber(args[2]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	endIndex := int(end)
	if endIndex > len(str) {
		endIndex = len(str)
	}

	if startIndex >= endIndex {
		return "", nil
	}

	return str[startIndex:endIndex], nil
}

func funcToLower(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("toLower requires exactly 1 argument")
	}

	str, ok := args[0].(string)
	if !ok {
		str = fmt.Sprintf("%v", args[0])
	}

	return strings.ToLower(str), nil
}

func funcToUpper(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("toUpper requires exactly 1 argument")
	}

	str, ok := args[0].(string)
	if !ok {
		str = fmt.Sprintf("%v", args[0])
	}

	return strings.ToUpper(str), nil
}

func funcTrim(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("trim requires exactly 1 argument")
	}

	str, ok := args[0].(string)
	if !ok {
		str = fmt.Sprintf("%v", args[0])
	}

	return strings.TrimSpace(str), nil
}

func funcJoin(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("join requires exactly 2 arguments")
	}

	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("first argument must be an array")
	}

	separator, ok := args[1].(string)
	if !ok {
		separator = fmt.Sprintf("%v", args[1])
	}

	strArray := make([]string, len(array))
	for i, item := range array {
		strArray[i] = fmt.Sprintf("%v", item)
	}

	return strings.Join(strArray, separator), nil
}

func funcFirst(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("first requires exactly 1 argument")
	}

	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}

	if len(array) == 0 {
		return nil, nil
	}

	return array[0], nil
}

func funcLast(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("last requires exactly 1 argument")
	}

	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}

	if len(array) == 0 {
		return nil, nil
	}

	return array[len(array)-1], nil
}

func funcCount(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("count requires exactly 1 argument")
	}

	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}

	return len(array), nil
}

func funcToString(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("toString requires exactly 1 argument")
	}

	return fmt.Sprintf("%v", args[0]), nil
}

func funcToNumber(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("toNumber requires exactly 1 argument")
	}

	num, err := toNumber(args[0]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	return num, nil
}

func funcToBool(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("toBool requires exactly 1 argument")
	}

	switch v := args[0].(type) {
	case bool:
		return v, nil
	case int:
		return v != 0, nil
	case float64:
		return v != 0, nil
	case string:
		lower := strings.ToLower(v)
		return lower == "true" || lower == "yes" || lower == "1", nil
	default:
		return false, nil
	}
}

func funcDefault(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("default requires exactly 2 arguments")
	}

	if args[0] == nil {
		return args[1], nil
	}

	// Check for empty string
	if str, ok := args[0].(string); ok && str == "" {
		return args[1], nil
	}

	return args[0], nil
}

func funcCoalesce(args []interface{}) (interface{}, error) {
	if len(args) < 1 {
		return nil, errors.New("coalesce requires at least 1 argument")
	}

	for _, arg := range args {
		if arg != nil {
			// For strings, check if it's empty
			if str, ok := arg.(string); ok && str == "" {
				continue
			}
			return arg, nil
		}
	}

	// If all values are nil/empty, return the last one
	return args[len(args)-1], nil
}

func funcNow(args []interface{}) (interface{}, error) {
	return time.Now(), nil
}

func funcFormatDate(args []interface{}) (interface{}, error) {
	if len(args) < 1 || len(args) > 2 {
		return nil, errors.New("formatDate requires 1 or 2 arguments")
	}

	var t time.Time
	var format string

	// Handle the date argument
	switch v := args[0].(type) {
	case time.Time:
		t = v
	case string:
		var err error
		// Try some common formats
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, f := range formats {
			t, err = time.Parse(f, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format")
		}
	default:
		return nil, errors.New("first argument must be a date")
	}

	// Handle the format argument
	if len(args) == 2 {
		var ok bool
		format, ok = args[1].(string)
		if !ok {
			return nil, errors.New("format must be a string")
		}
	} else {
		// Default format
		format = "2006-01-02"
	}

	return t.Format(format), nil
}

func funcAddDays(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("addDays requires exactly 2 arguments")
	}

	var t time.Time

	// Handle the date argument
	switch v := args[0].(type) {
	case time.Time:
		t = v
	case string:
		var err error
		// Try some common formats
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, f := range formats {
			t, err = time.Parse(f, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format")
		}
	default:
		return nil, errors.New("first argument must be a date")
	}

	// Handle the days argument
	days, err := toNumber(args[1]) // Uses the updated toNumber
	if err != nil {
		return nil, err
	}

	// Add days
	return t.AddDate(0, 0, int(days)), nil
}

func funcAnd(args []interface{}) (interface{}, error) {
	if len(args) < 1 {
		return true, nil // Empty AND is true
	}

	for _, arg := range args {
		// Convert arg to boolean
		var boolVal bool

		switch v := arg.(type) {
		case bool:
			boolVal = v
		case int:
			boolVal = v != 0
		case float64:
			boolVal = v != 0
		case string:
			boolVal = v != ""
		case nil:
			boolVal = false
		default:
			boolVal = true // Non-nil, non-empty values are truthy
		}

		if !boolVal {
			return false, nil // Short-circuit
		}
	}

	return true, nil
}

func funcOr(args []interface{}) (interface{}, error) {
	if len(args) < 1 {
		return false, nil // Empty OR is false
	}

	for _, arg := range args {
		// Convert arg to boolean
		var boolVal bool

		switch v := arg.(type) {
		case bool:
			boolVal = v
		case int:
			boolVal = v != 0
		case float64:
			boolVal = v != 0
		case string:
			boolVal = v != ""
		case nil:
			boolVal = false
		default:
			boolVal = true // Non-nil, non-empty values are truthy
		}

		if boolVal {
			return true, nil // Short-circuit
		}
	}

	return false, nil
}

// Helper function to convert various types to float64
func toNumber(value interface{}) (float64, error) {
	switch v := value.(type) {
	case int:
		return float64(v), nil
	case int32:
		return float64(v), nil
	case int64:
		return float64(v), nil
	case float32:
		return float64(v), nil
	case float64:
		return v, nil
	case string:
		// Attempt to parse the string to a float64
		f, err := strconv.ParseFloat(v, 64)
		if err == nil {
			return f, nil
		}
		// If string parsing fails, it's an error.
		return 0, fmt.Errorf("string value '%s' is not numeric and cannot be converted to a number", v)
	default:
		// For any other types that are not directly handled and not string,
		// try reflection to see if they are fundamentally numeric kinds.
		rv := reflect.ValueOf(value)
		switch rv.Kind() {
		case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
			return float64(rv.Int()), nil
		case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
			return float64(rv.Uint()), nil
		case reflect.Float32, reflect.Float64:
			return rv.Float(), nil
		default:
			return 0, fmt.Errorf("value %v (type %T) is not numeric and cannot be converted to a number", value, value)
		}
	}
}

// toNumberReflect is no longer needed as its logic is merged into toNumber.
// You can remove it or comment it out if it's defined elsewhere in your functions.go.
/*
func toNumberReflect(v interface{}) (float64, error) {
	rv := reflect.ValueOf(v)
	switch rv.Kind() {
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		return float64(rv.Int()), nil
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
		return float64(rv.Uint()), nil
	case reflect.Float32, reflect.Float64:
		return rv.Float(), nil
	default:
		return 0, fmt.Errorf("value %v (type %T) is not numeric", v, v)
	}
}
*/

func funcIf(args []interface{}) (interface{}, error) {
	if len(args) != 3 {
		return nil, errors.New("if function requires 3 arguments: condition, trueValue, falseValue")
	}

	condition, ok := args[0].(bool)
	if !ok {
		if args[0] == nil {
			condition = false
		} else {
			// Try to convert to bool
			switch v := args[0].(type) {
			case int:
				condition = v != 0
			case float64:
				condition = v != 0
			case string:
				condition = v != ""
			default:
				return nil, errors.New("condition must be a boolean")
			}
		}
	}

	if condition {
		return args[1], nil
	}

	return args[2], nil
}

func funcEquals(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("eq function requires 2 arguments")
	}

	// Handle numeric comparison for mixed types (int/float)
	if isNumber(args[0]) && isNumber(args[1]) {
		num1, err := toNumber(args[0]) // Uses the updated toNumber
		if err != nil {
			return nil, err
		}
		num2, err := toNumber(args[1]) // Uses the updated toNumber
		if err != nil {
			return nil, err
		}
		return num1 == num2, nil
	}

	// Default comparison
	return args[0] == args[1], nil
}

func funcNotEquals(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("ne function requires 2 arguments")
	}

	// Handle numeric comparison for mixed types (int/float)
	// This makes `ne` consistent with `eq` for numbers
	if isNumber(args[0]) && isNumber(args[1]) {
		num1, err := toNumber(args[0])
		if err != nil {
			// If conversion fails for one, they are likely not equal in a numeric sense
			// but this could be debated. Fallback to general inequality.
			return args[0] != args[1], nil
		}
		num2, err := toNumber(args[1])
		if err != nil {
			return args[0] != args[1], nil
		}
		return num1 != num2, nil
	}

	return args[0] != args[1], nil
}

func funcGreaterThan(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("gt function requires exactly 2 arguments")
	}

	n1, err1 := toNumber(args[0])
	n2, err2 := toNumber(args[1])

	if err1 == nil && err2 == nil {
		return n1 > n2, nil
	}

	// 2) Fallback string comparison if both are strings and numeric conversion failed for at least one
	//    (or if they were strings to begin with and numeric conversion was not applicable/desired by type system)
	if s1, ok1 := args[0].(string); ok1 {
		if s2, ok2 := args[1].(string); ok2 {
			return s1 > s2, nil
		}
	}

	// 3) No valid comparison found
	return nil, fmt.Errorf("incomparable types for gt: %T and %T (after attempting numeric conversion)", args[0], args[1])
}

func funcLessThan(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("lt function requires 2 arguments")
	}

	// 1) Numeric comparison: convert both to float64
	n1, err1 := toNumber(args[0]) // Uses the updated toNumber
	n2, err2 := toNumber(args[1]) // Uses the updated toNumber

	if err1 == nil && err2 == nil {
		return n1 < n2, nil
	}

	// 2) Fallback string comparison
	if s1, ok1 := args[0].(string); ok1 {
		if s2, ok2 := args[1].(string); ok2 {
			return s1 < s2, nil
		}
	}
	return nil, fmt.Errorf("incomparable types for lt: %T and %T (after attempting numeric conversion)", args[0], args[1])
}

func funcFormat(args []interface{}) (interface{}, error) {
	if len(args) < 1 {
		return nil, errors.New("format function requires at least 1 argument")
	}

	format, ok := args[0].(string)
	if !ok {
		return nil, errors.New("first argument to format function must be a string")
	}

	// Convert arguments to appropriate types for formatting
	formattedArgs := make([]interface{}, len(args)-1)
	for i, arg := range args[1:] {
		// Handle common type conversions
		switch v := arg.(type) {
		case float64:
			// If format contains %d, convert float to int
			if strings.Contains(format, "%d") {
				formattedArgs[i] = int(v)
			} else {
				formattedArgs[i] = v
			}
		default:
			formattedArgs[i] = v
		}
	}

	return fmt.Sprintf(format, formattedArgs...), nil
}

// And implement these functions
func funcGreaterThanOrEqual(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("gte function requires 2 arguments")
	}

	n1, err1 := toNumber(args[0]) // Uses the updated toNumber
	n2, err2 := toNumber(args[1]) // Uses the updated toNumber

	if err1 == nil && err2 == nil {
		return n1 >= n2, nil
	}
	if s1, ok1 := args[0].(string); ok1 {
		if s2, ok2 := args[1].(string); ok2 {
			return s1 >= s2, nil
		}
	}
	return nil, fmt.Errorf("incomparable types for gte: %T and %T (after attempting numeric conversion)", args[0], args[1])
}

func funcLessThanOrEqual(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("lte function requires 2 arguments")
	}

	// Try to convert both to numbers
	n1, err1 := toNumber(args[0]) // Uses the updated toNumber
	n2, err2 := toNumber(args[1]) // Uses the updated toNumber

	if err1 == nil && err2 == nil {
		return n1 <= n2, nil
	}

	// Compare based on type
	if s1, ok1 := args[0].(string); ok1 {
		if s2, ok2 := args[1].(string); ok2 {
			return s1 <= s2, nil
		}
	}

	return nil, fmt.Errorf("incomparable types for lte: %T and %T (after attempting numeric conversion)", args[0], args[1])
}
func funcAbs(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("abs requires exactly 1 argument")
	}
	num, err := toNumber(args[0])
	if err != nil {
		return nil, err
	}
	return math.Abs(num), nil
}

func funcCeil(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("ceil requires exactly 1 argument")
	}
	num, err := toNumber(args[0])
	if err != nil {
		return nil, err
	}
	return math.Ceil(num), nil
}

func funcFloor(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("floor requires exactly 1 argument")
	}
	num, err := toNumber(args[0])
	if err != nil {
		return nil, err
	}
	return math.Floor(num), nil
}

func funcPow(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("pow requires exactly 2 arguments")
	}
	base, err := toNumber(args[0])
	if err != nil {
		return nil, err
	}
	exp, err := toNumber(args[1])
	if err != nil {
		return nil, err
	}
	return math.Pow(base, exp), nil
}

func funcSqrt(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("sqrt requires exactly 1 argument")
	}
	num, err := toNumber(args[0])
	if err != nil {
		return nil, err
	}
	if num < 0 {
		return nil, errors.New("cannot take square root of negative number")
	}
	return math.Sqrt(num), nil
}

func funcRandom(args []interface{}) (interface{}, error) {
	if len(args) > 2 {
		return nil, errors.New("random requires 0, 1, or 2 arguments")
	}
	if len(args) == 0 {
		return rand.Float64(), nil
	}
	if len(args) == 1 {
		max, err := toNumber(args[0])
		if err != nil {
			return nil, err
		}
		return rand.Float64() * max, nil
	}
	min, err := toNumber(args[0])
	if err != nil {
		return nil, err
	}
	max, err := toNumber(args[1])
	if err != nil {
		return nil, err
	}
	return rand.Float64()*(max-min) + min, nil
}

// Enhanced String Functions
func funcSplit(args []interface{}) (interface{}, error) {
	if len(args) < 1 || len(args) > 2 {
		return nil, errors.New("split requires 1 or 2 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	delimiter := ","
	if len(args) == 2 {
		delimiter = fmt.Sprintf("%v", args[1])
	}
	parts := strings.Split(str, delimiter)
	result := make([]interface{}, len(parts))
	for i, part := range parts {
		result[i] = part
	}
	return result, nil
}

func funcReplace(args []interface{}) (interface{}, error) {
	if len(args) != 3 {
		return nil, errors.New("replace requires exactly 3 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	oldStr := fmt.Sprintf("%v", args[1])
	newStr := fmt.Sprintf("%v", args[2])
	return strings.Replace(str, oldStr, newStr, 1), nil
}

func funcReplaceAll(args []interface{}) (interface{}, error) {
	if len(args) != 3 {
		return nil, errors.New("replaceAll requires exactly 3 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	oldStr := fmt.Sprintf("%v", args[1])
	newStr := fmt.Sprintf("%v", args[2])
	return strings.ReplaceAll(str, oldStr, newStr), nil
}

func funcIndexOf(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("indexOf requires exactly 2 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	substr := fmt.Sprintf("%v", args[1])
	return strings.Index(str, substr), nil
}

func funcLastIndexOf(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("lastIndexOf requires exactly 2 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	substr := fmt.Sprintf("%v", args[1])
	return strings.LastIndex(str, substr), nil
}

func funcStartsWith(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("startsWith requires exactly 2 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	prefix := fmt.Sprintf("%v", args[1])
	return strings.HasPrefix(str, prefix), nil
}

func funcEndsWith(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("endsWith requires exactly 2 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	suffix := fmt.Sprintf("%v", args[1])
	return strings.HasSuffix(str, suffix), nil
}

func funcPadStart(args []interface{}) (interface{}, error) {
	if len(args) < 2 || len(args) > 3 {
		return nil, errors.New("padStart requires 2 or 3 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	targetLen, err := toNumber(args[1])
	if err != nil {
		return nil, err
	}
	padStr := " "
	if len(args) == 3 {
		padStr = fmt.Sprintf("%v", args[2])
	}

	target := int(targetLen)
	if target <= len(str) {
		return str, nil
	}

	padLen := target - len(str)
	if len(padStr) == 0 {
		return str, nil
	}

	pad := strings.Repeat(padStr, (padLen/len(padStr))+1)[:padLen]
	return pad + str, nil
}

func funcPadEnd(args []interface{}) (interface{}, error) {
	if len(args) < 2 || len(args) > 3 {
		return nil, errors.New("padEnd requires 2 or 3 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	targetLen, err := toNumber(args[1])
	if err != nil {
		return nil, err
	}
	padStr := " "
	if len(args) == 3 {
		padStr = fmt.Sprintf("%v", args[2])
	}

	target := int(targetLen)
	if target <= len(str) {
		return str, nil
	}

	padLen := target - len(str)
	if len(padStr) == 0 {
		return str, nil
	}

	pad := strings.Repeat(padStr, (padLen/len(padStr))+1)[:padLen]
	return str + pad, nil
}

func funcRepeat(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("repeat requires exactly 2 arguments")
	}
	str := fmt.Sprintf("%v", args[0])
	count, err := toNumber(args[1])
	if err != nil {
		return nil, err
	}
	if count < 0 {
		return nil, errors.New("repeat count must be non-negative")
	}
	return strings.Repeat(str, int(count)), nil
}

// Enhanced Array Functions
func funcSlice(args []interface{}) (interface{}, error) {
	if len(args) < 2 || len(args) > 3 {
		return nil, errors.New("slice requires 2 or 3 arguments")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("first argument must be an array")
	}

	start, err := toNumber(args[1])
	if err != nil {
		return nil, err
	}
	startIdx := int(start)
	if startIdx < 0 {
		startIdx = 0
	}
	if startIdx > len(array) {
		startIdx = len(array)
	}

	endIdx := len(array)
	if len(args) == 3 {
		end, err := toNumber(args[2])
		if err != nil {
			return nil, err
		}
		endIdx = int(end)
		if endIdx > len(array) {
			endIdx = len(array)
		}
		if endIdx < startIdx {
			endIdx = startIdx
		}
	}

	return array[startIdx:endIdx], nil
}

func funcReverse(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("reverse requires exactly 1 argument")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}

	result := make([]interface{}, len(array))
	for i := 0; i < len(array); i++ {
		result[i] = array[len(array)-1-i]
	}
	return result, nil
}

func funcSort(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("sort requires exactly 1 argument")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}

	result := make([]interface{}, len(array))
	copy(result, array)

	sort.Slice(result, func(i, j int) bool {
		return fmt.Sprintf("%v", result[i]) < fmt.Sprintf("%v", result[j])
	})

	return result, nil
}

func funcContains(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("contains requires exactly 2 arguments")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("first argument must be an array")
	}

	searchValue := args[1]
	for _, item := range array {
		if reflect.DeepEqual(item, searchValue) {
			return true, nil
		}
	}
	return false, nil
}

func funcArrayIndexOf(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("arrayIndexOf requires exactly 2 arguments")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("first argument must be an array")
	}

	searchValue := args[1]
	for i, item := range array {
		if reflect.DeepEqual(item, searchValue) {
			return i, nil
		}
	}
	return -1, nil
}

func funcUnique(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("unique requires exactly 1 argument")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}

	seen := make(map[string]bool)
	result := make([]interface{}, 0)

	for _, item := range array {
		key := fmt.Sprintf("%v", item)
		if !seen[key] {
			seen[key] = true
			result = append(result, item)
		}
	}

	return result, nil
}

func funcFlatten(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("flatten requires exactly 1 argument")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}

	result := make([]interface{}, 0)
	for _, item := range array {
		if subArray, ok := item.([]interface{}); ok {
			result = append(result, subArray...)
		} else {
			result = append(result, item)
		}
	}

	return result, nil
}

func funcMax(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("max requires exactly 1 argument")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}
	if len(array) == 0 {
		return nil, errors.New("cannot find max of empty array")
	}

	max, err := toNumber(array[0])
	if err != nil {
		return nil, err
	}

	for i := 1; i < len(array); i++ {
		num, err := toNumber(array[i])
		if err != nil {
			return nil, err
		}
		if num > max {
			max = num
		}
	}

	return max, nil
}

func funcMin(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("min requires exactly 1 argument")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}
	if len(array) == 0 {
		return nil, errors.New("cannot find min of empty array")
	}

	min, err := toNumber(array[0])
	if err != nil {
		return nil, err
	}

	for i := 1; i < len(array); i++ {
		num, err := toNumber(array[i])
		if err != nil {
			return nil, err
		}
		if num < min {
			min = num
		}
	}

	return min, nil
}

func funcSum(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("sum requires exactly 1 argument")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}

	sum := 0.0
	for _, item := range array {
		num, err := toNumber(item)
		if err != nil {
			return nil, err
		}
		sum += num
	}

	return sum, nil
}

func funcAverage(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("average requires exactly 1 argument")
	}
	array, ok := args[0].([]interface{})
	if !ok {
		return nil, errors.New("argument must be an array")
	}
	if len(array) == 0 {
		return nil, errors.New("cannot calculate average of empty array")
	}

	sum := 0.0
	for _, item := range array {
		num, err := toNumber(item)
		if err != nil {
			return nil, err
		}
		sum += num
	}

	return sum / float64(len(array)), nil
}

// Object Functions
func funcKeys(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("keys requires exactly 1 argument")
	}
	obj, ok := args[0].(map[string]interface{})
	if !ok {
		return nil, errors.New("argument must be an object")
	}

	keys := make([]interface{}, 0, len(obj))
	for key := range obj {
		keys = append(keys, key)
	}

	return keys, nil
}

func funcValues(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("values requires exactly 1 argument")
	}
	obj, ok := args[0].(map[string]interface{})
	if !ok {
		return nil, errors.New("argument must be an object")
	}

	values := make([]interface{}, 0, len(obj))
	for _, value := range obj {
		values = append(values, value)
	}

	return values, nil
}

func funcEntries(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("entries requires exactly 1 argument")
	}
	obj, ok := args[0].(map[string]interface{})
	if !ok {
		return nil, errors.New("argument must be an object")
	}

	entries := make([]interface{}, 0, len(obj))
	for key, value := range obj {
		entry := []interface{}{key, value}
		entries = append(entries, entry)
	}

	return entries, nil
}

func funcHasProperty(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("hasProperty requires exactly 2 arguments")
	}
	obj, ok := args[0].(map[string]interface{})
	if !ok {
		return nil, errors.New("first argument must be an object")
	}

	key := fmt.Sprintf("%v", args[1])
	_, exists := obj[key]
	return exists, nil
}

func funcGet(args []interface{}) (interface{}, error) {
	if len(args) < 2 || len(args) > 3 {
		return nil, errors.New("get requires 2 or 3 arguments")
	}
	obj, ok := args[0].(map[string]interface{})
	if !ok {
		return nil, errors.New("first argument must be an object")
	}

	key := fmt.Sprintf("%v", args[1])
	if value, exists := obj[key]; exists {
		return value, nil
	}

	if len(args) == 3 {
		return args[2], nil
	}

	return nil, nil
}

func funcMerge(args []interface{}) (interface{}, error) {
	if len(args) < 1 {
		return nil, errors.New("merge requires at least 1 argument")
	}

	result := make(map[string]interface{})

	for _, arg := range args {
		obj, ok := arg.(map[string]interface{})
		if !ok {
			return nil, errors.New("all arguments must be objects")
		}

		for key, value := range obj {
			result[key] = value
		}
	}

	return result, nil
}

// Enhanced Date Functions
func funcParseDate(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("parseDate requires exactly 1 argument")
	}

	var t time.Time
	var err error

	switch v := args[0].(type) {
	case string:
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format")
		}
	case time.Time:
		t = v
	default:
		return nil, errors.New("argument must be a date string or time object")
	}

	return t, nil
}

func funcAddMonths(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("addMonths requires exactly 2 arguments")
	}

	var t time.Time
	switch v := args[0].(type) {
	case time.Time:
		t = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format")
		}
	default:
		return nil, errors.New("first argument must be a date")
	}

	months, err := toNumber(args[1])
	if err != nil {
		return nil, err
	}

	return t.AddDate(0, int(months), 0), nil
}

func funcAddYears(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("addYears requires exactly 2 arguments")
	}

	var t time.Time
	switch v := args[0].(type) {
	case time.Time:
		t = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format")
		}
	default:
		return nil, errors.New("first argument must be a date")
	}

	years, err := toNumber(args[1])
	if err != nil {
		return nil, err
	}

	return t.AddDate(int(years), 0, 0), nil
}

func funcDiffDays(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("diffDays requires exactly 2 arguments")
	}

	var t1, t2 time.Time

	switch v := args[0].(type) {
	case time.Time:
		t1 = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t1, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format for first argument")
		}
	default:
		return nil, errors.New("first argument must be a date")
	}

	switch v := args[1].(type) {
	case time.Time:
		t2 = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t2, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format for second argument")
		}
	default:
		return nil, errors.New("second argument must be a date")
	}

	diff := t2.Sub(t1)
	days := int(math.Abs(diff.Hours() / 24))
	return days, nil
}

func funcStartOfDay(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("startOfDay requires exactly 1 argument")
	}

	var t time.Time
	switch v := args[0].(type) {
	case time.Time:
		t = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format")
		}
	default:
		return nil, errors.New("argument must be a date")
	}

	return time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, t.Location()), nil
}

func funcEndOfDay(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("endOfDay requires exactly 1 argument")
	}

	var t time.Time
	switch v := args[0].(type) {
	case time.Time:
		t = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format")
		}
	default:
		return nil, errors.New("argument must be a date")
	}

	return time.Date(t.Year(), t.Month(), t.Day(), 23, 59, 59, 999999999, t.Location()), nil
}

func funcIsAfter(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("isAfter requires exactly 2 arguments")
	}

	var t1, t2 time.Time

	switch v := args[0].(type) {
	case time.Time:
		t1 = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t1, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format for first argument")
		}
	default:
		return nil, errors.New("first argument must be a date")
	}

	switch v := args[1].(type) {
	case time.Time:
		t2 = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t2, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format for second argument")
		}
	default:
		return nil, errors.New("second argument must be a date")
	}

	return t1.After(t2), nil
}

func funcIsBefore(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("isBefore requires exactly 2 arguments")
	}

	var t1, t2 time.Time

	switch v := args[0].(type) {
	case time.Time:
		t1 = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t1, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format for first argument")
		}
	default:
		return nil, errors.New("first argument must be a date")
	}

	switch v := args[1].(type) {
	case time.Time:
		t2 = v
	case string:
		var err error
		formats := []string{time.RFC3339, time.RFC1123, "2006-01-02", "2006-01-02 15:04:05"}
		for _, format := range formats {
			t2, err = time.Parse(format, v)
			if err == nil {
				break
			}
		}
		if err != nil {
			return nil, errors.New("invalid date format for second argument")
		}
	default:
		return nil, errors.New("second argument must be a date")
	}

	return t1.Before(t2), nil
}

// Utility Functions
func funcIsEmpty(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("isEmpty requires exactly 1 argument")
	}

	value := args[0]
	if value == nil {
		return true, nil
	}

	switch v := value.(type) {
	case string:
		return strings.TrimSpace(v) == "", nil
	case []interface{}:
		return len(v) == 0, nil
	case map[string]interface{}:
		return len(v) == 0, nil
	case int:
		return v == 0, nil
	case float64:
		return v == 0, nil
	case bool:
		return !v, nil
	default:
		return false, nil
	}
}

func funcIsNull(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("isNull requires exactly 1 argument")
	}
	return args[0] == nil, nil
}

func funcIsUndefined(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("isUndefined requires exactly 1 argument")
	}
	// In Go, we don't have undefined like JavaScript, so we check for nil
	return args[0] == nil, nil
}

func funcTypeOf(args []interface{}) (interface{}, error) {
	if len(args) != 1 {
		return nil, errors.New("typeOf requires exactly 1 argument")
	}

	value := args[0]
	if value == nil {
		return "null", nil
	}

	switch value.(type) {
	case bool:
		return "boolean", nil
	case int, int32, int64, float32, float64:
		return "number", nil
	case string:
		return "string", nil
	case []interface{}:
		return "array", nil
	case map[string]interface{}:
		return "object", nil
	case time.Time:
		return "date", nil
	default:
		return reflect.TypeOf(value).String(), nil
	}
}

// String Matching Functions
func funcMatches(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("matches requires exactly 2 arguments")
	}

	str := fmt.Sprintf("%v", args[0])
	pattern := fmt.Sprintf("%v", args[1])

	matched, err := regexp.MatchString(pattern, str)
	if err != nil {
		return nil, fmt.Errorf("invalid regular expression pattern: %v", err)
	}

	return matched, nil
}

func funcExtract(args []interface{}) (interface{}, error) {
	if len(args) != 2 {
		return nil, errors.New("extract requires exactly 2 arguments")
	}

	str := fmt.Sprintf("%v", args[0])
	pattern := fmt.Sprintf("%v", args[1])

	regex, err := regexp.Compile(pattern)
	if err != nil {
		return nil, fmt.Errorf("invalid regular expression pattern: %v", err)
	}

	match := regex.FindString(str)
	if match == "" {
		return nil, nil
	}

	return match, nil
}
